import { NextResponse } from 'next/server'
import { getDailyBriefing, todayKey } from '@/lib/briefing'

export async function GET(): Promise<NextResponse> {
  const result = await getDailyBriefing(todayKey())
  if (result == null) {
    return NextResponse.json(
      { data: null, error: { code: 'AI_ERROR', message: 'Briefing konnte nicht generiert werden' } },
      { status: 502 },
    )
  }
  return NextResponse.json({ data: { text: result.text, sources: result.sources, date: todayKey() }, error: null })
}
