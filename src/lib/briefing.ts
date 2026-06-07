import { unstable_cache } from 'next/cache'
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { generateDailyBriefing } from '@/agents/labi'
import { getEffectiveDailyBriefingPrompt } from '@/lib/promptStore'
import { logger } from '@/lib/logger'
import type { SourceContext } from '@/agents/labi'

export interface BriefingResult {
  text: string
  sources: SourceContext[]
}

export const getDailyBriefing = unstable_cache(
  async (dateKey: string): Promise<BriefingResult | null> => {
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

    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000,
    )
    const startIdx = dayOfYear % Math.max(allSources.length - 5, 1)
    const dailySources = allSources.slice(startIdx, startIdx + 5)

    try {
      const effectivePrompt = await getEffectiveDailyBriefingPrompt(dailySources)
      const text = await generateDailyBriefing(dailySources, effectivePrompt)
      return { text, sources: dailySources }
    } catch (err) {
      logger.error({ err }, 'Daily Briefing Fehler')
      return null
    }
  },
  ['daily-briefing'],
  { revalidate: 86400 },
)

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}
