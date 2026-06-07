import { NextRequest, NextResponse } from 'next/server'
import { getDailyBriefing, todayKey } from '@/lib/briefing'
import { checkRateLimit } from '@/lib/rateLimit'

export async function GET(req: NextRequest): Promise<NextResponse> {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? req.headers.get('x-real-ip') ?? 'unknown'
  const rl = checkRateLimit(ip, 20)
  if (!rl.allowed) {
    return NextResponse.json(
      { data: null, error: { code: 'RATE_LIMIT', message: 'Zu viele Anfragen. Bitte kurz warten.' } },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 60) } },
    )
  }

  const result = await getDailyBriefing(todayKey())
  if (result == null) {
    return NextResponse.json(
      { data: null, error: { code: 'AI_ERROR', message: 'Briefing konnte nicht generiert werden' } },
      { status: 502 },
    )
  }
  return NextResponse.json({ data: { text: result.text, sources: result.sources, date: todayKey() }, error: null })
}
