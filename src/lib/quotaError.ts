export function isGeminiQuotaError(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  const msg = err.message
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.toLowerCase().includes('quota')
}

export const QUOTA_MESSAGE =
  'Das Anfrage-Limit der kostenlosen Testversion ist momentan ausgeschöpft. ' +
  'Das Minutenlimit setzt sich nach ~60 Sekunden zurück, das Tageslimit täglich um Mitternacht (Pazifische Zeit / ca. 9 Uhr MEZ).'
