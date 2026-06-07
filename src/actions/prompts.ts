'use server'

import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { db } from '@/db/index'
import { promptOverrides, ragDocuments } from '@/db/schema'
import { getCurrentAdminId } from '@/actions/auth'
import { logger } from '@/lib/logger'
import type { ActionResult } from '@/lib/actionResult'

// ── Prompt Overrides ─────────────────────────────────────────────────────────

const saveSchema = z.object({
  promptKey: z.string().min(1).max(100),
  content: z.string().min(1).max(20000),
})

export async function savePromptOverride(
  key: string,
  content: string,
): Promise<ActionResult> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  const parsed = saveSchema.safeParse({ promptKey: key, content })
  if (!parsed.success) return { data: null, error: { code: 'VALIDATION_ERROR', message: 'Ungültige Eingabe' } }

  try {
    await db
      .insert(promptOverrides)
      .values({ promptKey: parsed.data.promptKey, content: parsed.data.content })
      .onConflictDoUpdate({
        target: promptOverrides.promptKey,
        set: { content: parsed.data.content, updatedAt: new Date() },
      })
    revalidatePath('/admin/prompts')
    return { data: undefined, error: null }
  } catch (err) {
    logger.error({ err, key }, 'savePromptOverride fehlgeschlagen')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Speichern fehlgeschlagen' } }
  }
}

export async function deletePromptOverride(
  key: string,
): Promise<ActionResult> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  try {
    await db.delete(promptOverrides).where(eq(promptOverrides.promptKey, key))
    revalidatePath('/admin/prompts')
    return { data: undefined, error: null }
  } catch (err) {
    logger.error({ err, key }, 'deletePromptOverride fehlgeschlagen')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Löschen fehlgeschlagen' } }
  }
}

// ── RAG Documents ────────────────────────────────────────────────────────────

const ragCreateSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(500).optional(),
  content: z.string().min(1).max(100000),
  scopes: z.array(z.string().min(1).max(50)).min(1).max(10),
})

export async function createRagDocument(input: {
  name: string
  description?: string
  content: string
  scopes: string[]
}): Promise<ActionResult> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  const parsed = ragCreateSchema.safeParse(input)
  if (!parsed.success) return { data: null, error: { code: 'VALIDATION_ERROR', message: 'Ungültige Eingabe' } }

  try {
    await db.insert(ragDocuments).values({
      name: parsed.data.name,
      description: parsed.data.description,
      content: parsed.data.content,
      scopes: parsed.data.scopes,
    })
    revalidatePath('/admin/rag')
    return { data: undefined, error: null }
  } catch (err) {
    logger.error({ err }, 'createRagDocument fehlgeschlagen')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Dokument konnte nicht gespeichert werden' } }
  }
}

export async function toggleRagDocument(
  id: string,
  active: boolean,
): Promise<ActionResult> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  try {
    await db.update(ragDocuments).set({ active }).where(eq(ragDocuments.id, id))
    revalidatePath('/admin/rag')
    return { data: undefined, error: null }
  } catch (err) {
    logger.error({ err, id }, 'toggleRagDocument fehlgeschlagen')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Aktualisierung fehlgeschlagen' } }
  }
}

export async function deleteRagDocument(
  id: string,
): Promise<ActionResult> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  try {
    await db.delete(ragDocuments).where(eq(ragDocuments.id, id))
    revalidatePath('/admin/rag')
    return { data: undefined, error: null }
  } catch (err) {
    logger.error({ err, id }, 'deleteRagDocument fehlgeschlagen')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Löschen fehlgeschlagen' } }
  }
}
