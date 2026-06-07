import { NextRequest } from 'next/server'
import { z } from 'zod'
import { genAI, MODEL_ID } from '@/lib/gemini'
import { buildSystemPrompt } from '@/agents/labi'
import { logger } from '@/lib/logger'
import { checkRateLimit } from '@/lib/rateLimit'
import { isGeminiQuotaError } from '@/lib/quotaError'

export const runtime = 'nodejs'

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return req.headers.get('x-real-ip') ?? 'unknown'
}

const historyItemSchema = z.object({
  role: z.enum(['user', 'model']),
  text: z.string().max(4000),
})

const bodySchema = z.object({
  message: z.string().min(1).max(2000),
  context: z.discriminatedUnion('context', [
    z.object({ context: z.literal('general') }),
    z.object({ context: z.literal('module'), moduleId: z.string() }),
    z.object({
      context: z.literal('research'),
      thema: z.string(),
      moduleIds: z.array(z.string()).optional(),
    }),
    z.object({ context: z.literal('chat'), moduleId: z.string().optional() }),
    z.object({
      context: z.literal('doc'),
      typ: z.enum(['Literaturuebersicht', 'OnePager', 'Fortbildungsplan']),
      thema: z.string(),
    }),
  ]),
  history: z.array(historyItemSchema).max(20).optional(),
})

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
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: 'VALIDATION_ERROR' }), { status: 400 })
  }

  const { message, context, history } = parsed.data
  const systemPrompt = buildSystemPrompt(context)
  const model = genAI.getGenerativeModel({ model: MODEL_ID, systemInstruction: systemPrompt })

  try {
    const chatHistory = history?.map((h) => ({ role: h.role, parts: [{ text: h.text }] })) ?? []
    const chat = model.startChat({ history: chatHistory })
    const result = await chat.sendMessageStream(message)

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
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
    logger.error({ err }, 'LAbbI chat stream fehlgeschlagen')
    return new Response(JSON.stringify({ error: 'AI_ERROR' }), { status: 500 })
  }
}
