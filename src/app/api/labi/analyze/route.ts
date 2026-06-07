import { NextRequest } from 'next/server'
import { z } from 'zod'
import { genAI, MODEL_ID } from '@/lib/gemini'
import { logger } from '@/lib/logger'
import { checkRateLimit } from '@/lib/rateLimit'
import { isGeminiQuotaError } from '@/lib/quotaError'

export const runtime = 'nodejs'

const bodySchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('url'), url: z.string().url().max(2000) }),
  z.object({
    type: z.literal('file'),
    data: z.string().max(5_500_000), // ~4 MB base64 bei max. 3 MB Datei
    mimeType: z.enum(['application/pdf', 'text/plain']),
    name: z.string().max(200),
  }),
])

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for')
  if (fwd) {
    const first = fwd.split(',')[0]?.trim()
    if (first) return first
  }
  return req.headers.get('x-real-ip') ?? 'unknown'
}

function stripHtml(html: string): string {
  // Bounded quantifier prevents catastrophic backtracking
  return html
    .replace(/<[^>]{0,2000}>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 8000)
}

const SYSTEM_INSTRUCTION =
  'Du bist LAbbI, eine wissenschaftliche KI-Assistentin für KI & Bildung in Baden-Württemberg. ' +
  'Analysiere das bereitgestellte Material präzise und strukturiert auf Deutsch. ' +
  'Antworte wissenschaftlich aber verständlich. ' +
  'Gliedere deine Antwort: **Kernaussage** (2–3 Sätze), **Relevanz für Bildung & KI** (2–3 Sätze), **Offene Fragen** (1–2 Sätze). ' +
  'Maximal 300 Wörter.'

export async function POST(req: NextRequest): Promise<Response> {
  const rl = checkRateLimit(getClientIp(req))
  if (!rl.allowed) {
    return new Response(JSON.stringify({ error: 'RATE_LIMIT_EXCEEDED' }), {
      status: 429,
      headers: { 'Retry-After': String(rl.retryAfter ?? 60) },
    })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'INVALID_JSON' }), { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: 'VALIDATION_ERROR' }), { status: 400 })
  }

  const model = genAI.getGenerativeModel({ model: MODEL_ID, systemInstruction: SYSTEM_INSTRUCTION })

  try {
    let streamResult: Awaited<ReturnType<typeof model.generateContentStream>>

    if (parsed.data.type === 'url') {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 8000)
      let pageText: string
      try {
        const fetchRes = await fetch(parsed.data.url, {
          signal: controller.signal,
          headers: { 'User-Agent': 'KI-Labor-Schule-Bot/1.0 (educational)' },
        })
        const ct = fetchRes.headers.get('content-type') ?? ''
        const raw = await fetchRes.text()
        pageText = ct.includes('html') ? stripHtml(raw) : raw.slice(0, 8000)
      } catch {
        pageText = '[Inhalt nicht abrufbar – URL möglicherweise nicht öffentlich zugänglich]'
      } finally {
        clearTimeout(timeoutId)
      }
      streamResult = await model.generateContentStream(
        `Analysiere und fasse zusammen:\n\nQuelle: ${parsed.data.url}\n\n${pageText}`
      )
    } else {
      streamResult = await model.generateContentStream({
        contents: [{
          role: 'user' as const,
          parts: [
            { inlineData: { mimeType: parsed.data.mimeType, data: parsed.data.data } },
            { text: `Analysiere und fasse den Inhalt dieser Datei zusammen: "${parsed.data.name}"` },
          ],
        }],
      })
    }

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamResult.stream) {
            const text = chunk.text()
            if (text) controller.enqueue(new TextEncoder().encode(text))
          }
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (err) {
    if (isGeminiQuotaError(err)) {
      return new Response(JSON.stringify({ error: 'QUOTA_EXCEEDED' }), { status: 429 })
    }
    logger.error({ err }, 'LAbbI Materialanalyse fehlgeschlagen')
    return new Response(JSON.stringify({ error: 'AI_ERROR' }), { status: 500 })
  }
}
