import { unstable_cache } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/db/index'
import { promptOverrides, ragDocuments } from '@/db/schema'
import {
  buildSystemPrompt,
  buildSourceSystemPrompt,
  buildDailyBriefingPrompt,
  BASE_SYSTEM_PROMPT,
} from '@/agents/labi'
import type { LabiContext, SourceContext } from '@/agents/labi'
import { buildDocInitialMessage, DOC_PROMPT_TEMPLATES } from '@/lib/docPrompts'
import type { DocTyp, DocSource } from '@/lib/docPrompts'

export const DEFAULT_ANALYZE_PROMPT =
  'Du bist LAbbI, eine wissenschaftliche KI-Assistentin für KI & Bildung in Baden-Württemberg. ' +
  'Analysiere das bereitgestellte Material präzise und strukturiert auf Deutsch. ' +
  'Antworte wissenschaftlich aber verständlich. ' +
  'Gliedere deine Antwort: **Kernaussage** (2–3 Sätze), **Relevanz für Bildung & KI** (2–3 Sätze), **Offene Fragen** (1–2 Sätze). ' +
  'Maximal 300 Wörter.'

async function getOverride(key: string): Promise<string | null> {
  const [row] = await db
    .select({ content: promptOverrides.content })
    .from(promptOverrides)
    .where(eq(promptOverrides.promptKey, key))
    .limit(1)
  return row?.content ?? null
}

const getActiveRagDocs = unstable_cache(
  async () => db
    .select({ name: ragDocuments.name, content: ragDocuments.content, scopes: ragDocuments.scopes })
    .from(ragDocuments)
    .where(eq(ragDocuments.active, true)),
  ['rag-docs-active'],
  { revalidate: 3600 },
)

async function ragSuffix(scope: string): Promise<string> {
  const docs = await getActiveRagDocs()

  const isDocScope = scope.startsWith('labi.doc')
  const relevant = docs.filter(
    (d) =>
      d.scopes.includes('*') ||
      d.scopes.includes(scope) ||
      (isDocScope && d.scopes.includes('labi.doc')),
  )
  if (relevant.length === 0) return ''

  return (
    '\n\n---\nREFERENZDOKUMENTE (interne Wissensbasis für dieses Gespräch):\n' +
    relevant.map((d) => `=== ${d.name} ===\n${d.content}`).join('\n\n')
  )
}

function scopeKey(ctx: LabiContext): string {
  return ctx.context === 'doc' ? `labi.doc.${ctx.typ}` : `labi.${ctx.context}`
}

export async function getEffectiveSystemPrompt(ctx: LabiContext): Promise<string> {
  const key = scopeKey(ctx)
  const [override, rag] = await Promise.all([getOverride(key), ragSuffix(key)])
  return (override ?? buildSystemPrompt(ctx)) + rag
}

export async function getEffectiveSourceSystemPrompt(source: SourceContext): Promise<string> {
  const [override, rag] = await Promise.all([getOverride('labi.source'), ragSuffix('labi.source')])
  if (override) {
    return (
      `${override}\n\n---\nAKTUELLE QUELLE (Kontext für dieses Gespräch):\n` +
      `Vollständige Zitation: ${source.quelle}\n` +
      `Modul: ${source.modul}\nMaterialform: ${source.materialform}\n` +
      `Bewertung: ${source.sterne}/5 Sterne\nURL: ${source.url}` +
      (source.zusammenfassung ? `\nZusammenfassung: ${source.zusammenfassung}` : '') +
      '\n\nBeziehe deine Antworten auf diese Quelle.' +
      rag
    )
  }
  return buildSourceSystemPrompt(source) + rag
}

export async function getEffectiveDailyBriefingPrompt(sources: SourceContext[]): Promise<string> {
  const [override, rag] = await Promise.all([getOverride('labi.briefing'), ragSuffix('labi.briefing')])
  if (override) {
    const sourceList = sources
      .slice(0, 5)
      .map((s, i) => {
        const detail = s.zusammenfassung ? ` – ${s.zusammenfassung.slice(0, 120)}` : ''
        return `${i + 1}. ${s.quelle}${detail}`
      })
      .join('\n')
    return override.replace(/{quellenList}/g, sourceList) + rag
  }
  return buildDailyBriefingPrompt(sources) + rag
}

export async function getEffectiveAnalyzePrompt(): Promise<string> {
  const [override, rag] = await Promise.all([getOverride('labi.analyze'), ragSuffix('labi.analyze')])
  return (override ?? DEFAULT_ANALYZE_PROMPT) + rag
}

export async function getEffectiveDocInitialMessage(
  typ: DocTyp,
  thema: string,
  sources: DocSource[],
): Promise<string> {
  const override = await getOverride(`docPrompt.${typ}`)
  if (override) {
    const quellenList = sources
      .slice(0, 12)
      .map((s, i) => {
        const detail = s.zusammenfassung ? ` – ${s.zusammenfassung.slice(0, 80)}` : ''
        return `${i + 1}. [${s.modul}] ${s.quelle.slice(0, 100)}${detail}`
      })
      .join('\n')
    const moduleCount = new Set(sources.map((s) => s.modul)).size
    // Sanitize user-supplied thema before substituting into admin prompt template
    const safeTema = (thema || 'KI in der Bildung').replace(/[{}\\]/g, '').slice(0, 200)
    return override
      .replace(/{thema}/g, safeTema)
      .replace(/{quellenList}/g, quellenList)
      .replace(/{quellenzahl}/g, String(sources.length))
      .replace(/{moduleCount}/g, String(moduleCount))
  }
  return buildDocInitialMessage(typ, thema, sources)
}

export { BASE_SYSTEM_PROMPT, DOC_PROMPT_TEMPLATES }
