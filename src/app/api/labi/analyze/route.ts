import { NextRequest } from 'next/server'
import { z } from 'zod'
import { genAI, MODEL_ID, DEFAULT_GENERATION_CONFIG } from '@/lib/gemini'
import { getEffectiveAnalyzePrompt } from '@/lib/promptStore'
import { logger } from '@/lib/logger'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import { isGeminiQuotaError } from '@/lib/quotaError'
import { buildAnalyzeUrlPrompt, buildAnalyzeFilePrompt } from '@/lib/analyzePrompt'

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

// Fetched per-request so admin overrides take effect without redeploy
async function getSystemInstruction(): Promise<string> {
  return getEffectiveAnalyzePrompt()
}


const PRIVATE_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^::1$/,
  /^fc[0-9a-f]{2}:/i,
  /^fe[89ab][0-9a-f]:/i,
]

function isPrivateHost(hostname: string): boolean {
  return PRIVATE_PATTERNS.some((p) => p.test(hostname))
}

type UrlValidation = { ok: true; parsed: URL } | { ok: false; message: string }

function validateSafeUrl(raw: string): UrlValidation {
  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    return { ok: false, message: 'Ungültige URL' }
  }
  if (parsed.protocol !== 'https:') return { ok: false, message: 'Nur HTTPS-URLs erlaubt' }
  if (isPrivateHost(parsed.hostname)) return { ok: false, message: 'Interne Hosts nicht erlaubt' }
  return { ok: true, parsed }
}

async function fetchUrlContent(url: URL): Promise<string> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 8000)
  try {
    const fetchRes = await fetch(url.href, {
      signal: controller.signal,
      redirect: 'manual',
      headers: { 'User-Agent': 'KI-Labor-Schule-Bot/1.0 (educational)' },
    })
    // Block redirects to prevent SSRF via open redirects to internal hosts
    if (fetchRes.status >= 300 && fetchRes.status < 400) {
      return '[Inhalt nicht abrufbar – Weiterleitungen sind nicht erlaubt]'
    }
    const ct = fetchRes.headers.get('content-type') ?? ''
    const raw = await fetchRes.text()
    return ct.includes('html') ? stripHtml(raw) : raw.slice(0, 8000)
  } catch {
    return '[Inhalt nicht abrufbar – URL möglicherweise nicht öffentlich zugänglich]'
  } finally {
    clearTimeout(timeoutId)
  }
}

function stripHtml(html: string): string {
  // Bounded quantifier prevents catastrophic backtracking
  return html
    .replace(/<[^>]{0,2000}>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 8000)
}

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

  const systemInstruction = await getSystemInstruction()
  const model = genAI.getGenerativeModel({ model: MODEL_ID, systemInstruction, generationConfig: DEFAULT_GENERATION_CONFIG })

  try {
    let streamResult: Awaited<ReturnType<typeof model.generateContentStream>>

    if (parsed.data.type === 'url') {
      const urlResult = validateSafeUrl(parsed.data.url)
      if (!urlResult.ok) {
        return new Response(JSON.stringify({ error: 'VALIDATION_ERROR', message: urlResult.message }), { status: 400 })
      }
      const pageText = await fetchUrlContent(urlResult.parsed)
      streamResult = await model.generateContentStream(
        buildAnalyzeUrlPrompt(urlResult.parsed.href, pageText)
      )
    } else {
      streamResult = await model.generateContentStream({
        contents: [{
          role: 'user' as const,
          parts: [
            { inlineData: { mimeType: parsed.data.mimeType, data: parsed.data.data } },
            { text: buildAnalyzeFilePrompt(parsed.data.name) },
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
