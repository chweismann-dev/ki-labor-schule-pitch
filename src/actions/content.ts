'use server'

import { eq, ilike, or, count, desc } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { logger } from '@/lib/logger'
import { genAI, MODEL_ID } from '@/lib/gemini'
import { getCurrentAdminId } from '@/actions/auth'
import type { ContentItem } from '@/db/schema'

type ActionResult<T = void> = { data: T; error: null } | { data: null; error: { code: string; message: string } }

const MODULS = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'] as const
const KATEGORIEN = ['Handlungsrahmen', 'Evidenzbasiert', 'Qualitaetsgesichert', 'Perspektivgebend', 'Praxiserprobt'] as const
const MATERIALFORMEN = ['PDF', 'Link', 'Video', 'Podcast'] as const

const itemSchema = z.object({
  quelle: z.string().min(3, 'Quelle muss mindestens 3 Zeichen haben').max(2000),
  url: z.string().url('Ungültige URL'),
  modul: z.enum(MODULS),
  kategorie: z.enum(KATEGORIEN),
  materialform: z.enum(MATERIALFORMEN),
  sterne: z.coerce.number().int().min(1).max(5),
  zusammenfassung: z.string().max(2000).optional(),
})

export async function createContentItem(
  _prev: ActionResult<ContentItem> | null,
  formData: FormData,
): Promise<ActionResult<ContentItem>> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  const parsed = itemSchema.safeParse({
    quelle: formData.get('quelle'),
    url: formData.get('url'),
    modul: formData.get('modul'),
    kategorie: formData.get('kategorie'),
    materialform: formData.get('materialform'),
    sterne: formData.get('sterne'),
    zusammenfassung: formData.get('zusammenfassung') || undefined,
  })
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => i.message).join(', ')
    return { data: null, error: { code: 'VALIDATION_ERROR', message: msg } }
  }

  try {
    const [item] = await db.insert(contentItems).values(parsed.data).returning()
    return { data: item, error: null }
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('unique')) {
      return { data: null, error: { code: 'VALIDATION_ERROR', message: 'Ein Eintrag mit dieser URL und diesem Modul existiert bereits.' } }
    }
    logger.error({ err }, 'createContentItem: DB-Fehler')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Eintrag konnte nicht gespeichert werden.' } }
  }
}

export async function updateContentItem(
  id: string,
  _prev: ActionResult<ContentItem> | null,
  formData: FormData,
): Promise<ActionResult<ContentItem>> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  const parsed = itemSchema.safeParse({
    quelle: formData.get('quelle'),
    url: formData.get('url'),
    modul: formData.get('modul'),
    kategorie: formData.get('kategorie'),
    materialform: formData.get('materialform'),
    sterne: formData.get('sterne'),
    zusammenfassung: formData.get('zusammenfassung') || undefined,
  })
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => i.message).join(', ')
    return { data: null, error: { code: 'VALIDATION_ERROR', message: msg } }
  }

  try {
    const [item] = await db
      .update(contentItems)
      .set(parsed.data)
      .where(eq(contentItems.id, id))
      .returning()
    if (!item) return { data: null, error: { code: 'NOT_FOUND', message: 'Eintrag nicht gefunden.' } }
    return { data: item, error: null }
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('unique')) {
      return { data: null, error: { code: 'VALIDATION_ERROR', message: 'Ein Eintrag mit dieser URL und diesem Modul existiert bereits.' } }
    }
    logger.error({ err }, 'updateContentItem: DB-Fehler')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Eintrag konnte nicht aktualisiert werden.' } }
  }
}

export async function deleteContentItem(id: string): Promise<ActionResult> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  try {
    const deleted = await db.delete(contentItems).where(eq(contentItems.id, id)).returning({ id: contentItems.id })
    if (deleted.length === 0) {
      return { data: null, error: { code: 'NOT_FOUND', message: 'Eintrag nicht gefunden.' } }
    }
    return { data: undefined, error: null }
  } catch (err) {
    logger.error({ err }, 'deleteContentItem: DB-Fehler')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Eintrag konnte nicht gelöscht werden.' } }
  }
}

export async function getContentItemsForAdmin(opts: {
  q?: string
  page?: number
  pageSize?: number
}): Promise<ActionResult<{ items: ContentItem[]; total: number }>> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  const page = Math.max(1, opts.page ?? 1)
  const pageSize = Math.min(50, Math.max(1, opts.pageSize ?? 20))
  const offset = (page - 1) * pageSize

  try {
    const whereClause =
      opts.q && opts.q.trim().length > 0
        ? or(
            ilike(contentItems.quelle, `%${opts.q}%`),
            ilike(contentItems.url, `%${opts.q}%`),
          )
        : undefined

    const [items, [{ total }]] = await Promise.all([
      db
        .select()
        .from(contentItems)
        .where(whereClause)
        .orderBy(desc(contentItems.createdAt))
        .limit(pageSize)
        .offset(offset),
      db.select({ total: count() }).from(contentItems).where(whereClause),
    ])

    return { data: { items, total: Number(total) }, error: null }
  } catch (err) {
    logger.error({ err }, 'getContentItemsForAdmin: DB-Fehler')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Daten konnten nicht geladen werden.' } }
  }
}

function friendlyAiError(msg: string, isOverloaded: boolean, isQuota: boolean): string {
  if (isOverloaded) return 'LAbbI ist gerade überlastet — bitte in 1–2 Minuten nochmal versuchen.'
  if (isQuota) return 'Das API-Kontingent ist aufgebraucht — bitte später nochmal versuchen.'
  if (msg.includes('fetch') || msg.includes('network') || msg.includes('ECONNREFUSED')) {
    return 'Verbindungsproblem — bitte Internetverbindung prüfen.'
  }
  return 'Unbekannter Fehler beim KI-Aufruf — bitte später nochmal versuchen.'
}

const selectSchema = z.object({
  thema: z.string().min(1).max(500),
  items: z.array(z.object({ id: z.string(), modul: z.string(), quelle: z.string() })).min(1).max(200),
})

export async function selectItemsByThema(
  thema: string,
  items: { id: string; modul: string; quelle: string }[],
): Promise<ActionResult<string[]>> {
  const parsed = selectSchema.safeParse({ thema, items })
  if (!parsed.success) {
    return { data: null, error: { code: 'VALIDATION_ERROR', message: 'Ungültige Eingabe' } }
  }
  const itemList = parsed.data.items
    .map((item, i) => `${i + 1}.[${item.modul}] ${item.quelle.slice(0, 70)}`)
    .join('\n')
  const prompt = `Wähle passende Quellen für eine Fortbildung zum Thema "${parsed.data.thema}".\n\nQuellen:\n${itemList}\n\nAntworte NUR mit kommaseparierten Nummern (z.B. "1, 3, 7"). Kein weiterer Text.`
  const model = genAI.getGenerativeModel({ model: MODEL_ID })

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const result = await model.generateContent(prompt)
      const text = result.response.text()
      const numbers = text.match(/\d+/g)?.map(Number) ?? []
      const selectedIds = numbers
        .filter((n) => n >= 1 && n <= parsed.data.items.length)
        .map((n) => parsed.data.items[n - 1]!.id)
      if (selectedIds.length === 0) {
        return { data: null, error: { code: 'AI_ERROR', message: 'Keine passenden Quellen gefunden' } }
      }
      return { data: selectedIds, error: null }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      const isOverloaded = msg.includes('503') || msg.includes('overloaded') || msg.includes('high demand')
      const isQuota = msg.includes('429') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED')
      if (attempt < 3 && isOverloaded) {
        await new Promise((r) => setTimeout(r, attempt * 1500))
        continue
      }
      logger.error({ err, attempt }, 'selectItemsByThema fehlgeschlagen')
      return { data: null, error: { code: 'AI_ERROR', message: friendlyAiError(msg, isOverloaded, isQuota) } }
    }
  }
  return { data: null, error: { code: 'AI_ERROR', message: 'LAbbI ist gerade überlastet — bitte in 1–2 Minuten nochmal versuchen.' } }
}
