import { NextRequest } from 'next/server'
import { z } from 'zod'
import { genAI, MODEL_ID } from '@/lib/gemini'
import { buildSystemPrompt } from '@/agents/labi'
import { logger } from '@/lib/logger'

export const runtime = 'nodejs'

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
  ]),
})

export async function POST(req: NextRequest): Promise<Response> {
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

  const { message, context } = parsed.data
  const systemPrompt = buildSystemPrompt(context)
  const model = genAI.getGenerativeModel({ model: MODEL_ID, systemInstruction: systemPrompt })

  try {
    const chat = model.startChat({ history: [] })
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
    logger.error({ err }, 'LAbbI chat stream fehlgeschlagen')
    return new Response(JSON.stringify({ error: 'AI_ERROR' }), { status: 500 })
  }
}
