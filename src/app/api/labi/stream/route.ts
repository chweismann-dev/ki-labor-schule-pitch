import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { streamSourceChat } from '@/agents/labi'
import { getEffectiveSourceSystemPrompt } from '@/lib/promptStore'
import { logger } from '@/lib/logger'
import { checkRateLimit } from '@/lib/rateLimit'
import { isGeminiQuotaError } from '@/lib/quotaError'

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return req.headers.get('x-real-ip') ?? 'unknown'
}

const RequestSchema = z.object({
  sourceId: z.string().uuid(),
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        content: z.string().min(1).max(2000),
      }),
    )
    .min(1)
    .max(20),
})

export async function POST(req: NextRequest): Promise<NextResponse | Response> {
  const rl = checkRateLimit(getClientIp(req))
  if (!rl.allowed) {
    return NextResponse.json(
      { error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Zu viele Anfragen. Bitte warten.' } },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 60) } },
    )
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'Ungültiges JSON' } }, { status: 400 })
  }

  const parsed = RequestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message ?? 'Ungültige Eingabe' } },
      { status: 400 },
    )
  }

  const { sourceId, messages } = parsed.data

  const [source] = await db.select().from(contentItems).where(eq(contentItems.id, sourceId)).limit(1)
  if (!source) {
    return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Quelle nicht gefunden' } }, { status: 404 })
  }

  try {
    const sourceCtx = {
      quelle: source.quelle,
      zusammenfassung: source.zusammenfassung,
      modul: source.modul,
      materialform: source.materialform,
      sterne: source.sterne,
      url: source.url,
    }
    const systemInstruction = await getEffectiveSourceSystemPrompt(sourceCtx)
    const stream = await streamSourceChat(sourceCtx, messages, systemInstruction)
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (err) {
    if (isGeminiQuotaError(err)) {
      return NextResponse.json(
        { error: { code: 'QUOTA_EXCEEDED', message: 'Nutzungslimit erreicht' } },
        { status: 429 },
      )
    }
    logger.error({ err, sourceId }, 'LAbbI stream error')
    return NextResponse.json(
      { error: { code: 'AI_ERROR', message: 'KI-Antwort konnte nicht generiert werden' } },
      { status: 502 },
    )
  }
}
