import { NextResponse } from 'next/server'
import { unstable_cache } from 'next/cache'
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { generateDailyBriefing } from '@/agents/labi'
import { logger } from '@/lib/logger'

function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

const getCachedBriefing = unstable_cache(
  async (dateKey: string): Promise<string> => {
    logger.info({ dateKey }, 'Daily Briefing wird generiert')

    const allSources = await db
      .select({
        quelle: contentItems.quelle,
        zusammenfassung: contentItems.zusammenfassung,
        modul: contentItems.modul,
        materialform: contentItems.materialform,
        sterne: contentItems.sterne,
        url: contentItems.url,
      })
      .from(contentItems)

    // Deterministisch rotieren: Tagesnummer mod Anzahl bestimmt Start-Index
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000)
    const startIdx = dayOfYear % Math.max(allSources.length - 5, 1)
    const dailySources = allSources.slice(startIdx, startIdx + 5)

    return generateDailyBriefing(dailySources)
  },
  ['daily-briefing'],
  { revalidate: 86400 },
)

export async function GET(): Promise<NextResponse> {
  try {
    const text = await getCachedBriefing(todayKey())
    return NextResponse.json({ data: { text, date: todayKey() }, error: null })
  } catch (err) {
    logger.error({ err }, 'Daily Briefing Fehler')
    return NextResponse.json(
      { data: null, error: { code: 'AI_ERROR', message: 'Briefing konnte nicht generiert werden' } },
      { status: 502 },
    )
  }
}
