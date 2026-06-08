import { NextRequest } from 'next/server'
import { z } from 'zod'
import { inArray } from 'drizzle-orm'
import { genAI, MODEL_ID, DEFAULT_GENERATION_CONFIG, CHAT_GENERATION_CONFIG, DOC_GENERATION_CONFIG } from '@/lib/gemini'
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import {
  getEffectiveSystemPrompt,
  getEffectiveDocInitialMessage,
} from '@/lib/promptStore'
import { logger } from '@/lib/logger'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import { isGeminiQuotaError } from '@/lib/quotaError'

export const runtime = 'nodejs'

const historyItemSchema = z.object({
  role: z.enum(['user', 'model']),
  text: z.string().max(4000),
})

const bodySchema = z.object({
  message: z.string().max(12000),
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
    z.object({
      context: z.literal('doc-init'),
      typ: z.enum(['Literaturuebersicht', 'OnePager', 'Fortbildungsplan']),
      thema: z.string(),
      itemIds: z.array(z.string().uuid()).min(1).max(50),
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

  const { context, history } = parsed.data
  let message = parsed.data.message

  // doc-init: fetch items, build effective initial message, then treat as doc context
  let effectiveContext = context
  if (context.context === 'doc-init') {
    const items = await db
      .select({
        quelle: contentItems.quelle,
        modul: contentItems.modul,
        zusammenfassung: contentItems.zusammenfassung,
      })
      .from(contentItems)
      .where(inArray(contentItems.id, context.itemIds))

    message = await getEffectiveDocInitialMessage(context.typ, context.thema, items)
    effectiveContext = { context: 'doc', typ: context.typ, thema: context.thema }
  }

  const systemPrompt = await getEffectiveSystemPrompt(
    effectiveContext as Exclude<typeof effectiveContext, { context: 'doc-init' }>,
  )
  const ctx = effectiveContext.context
  const generationConfig =
    ctx === 'doc' ? DOC_GENERATION_CONFIG :
    ctx === 'chat' || ctx === 'research' ? CHAT_GENERATION_CONFIG :
    DEFAULT_GENERATION_CONFIG
  const model = genAI.getGenerativeModel({ model: MODEL_ID, systemInstruction: systemPrompt, generationConfig })

  try {
    const rawHistory = history?.map((h) => ({ role: h.role, parts: [{ text: h.text }] })) ?? []
    // Gemini rejects history that starts with a model turn (e.g. welcome message)
    const firstUserIdx = rawHistory.findIndex((m) => m.role === 'user')
    const chatHistory = firstUserIdx >= 0 ? rawHistory.slice(firstUserIdx) : []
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
