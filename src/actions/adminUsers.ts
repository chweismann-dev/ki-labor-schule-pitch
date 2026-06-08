'use server'

import { eq, count, and, ne } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/db/index'
import { adminUsers } from '@/db/schema'
import { hashPassword } from '@/lib/adminPassword'
import { getCurrentAdminId } from '@/actions/auth'
import { logger } from '@/lib/logger'
import type { ActionResult } from '@/lib/actionResult'

export type AdminUserRow = {
  id: string
  name: string
  email: string
  createdAt: Date
}

const createSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
})

export async function listAdminUsers(): Promise<ActionResult<AdminUserRow[]>> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  try {
    const rows = await db
      .select({ id: adminUsers.id, name: adminUsers.name, email: adminUsers.email, createdAt: adminUsers.createdAt })
      .from(adminUsers)
      .orderBy(adminUsers.createdAt)
    return { data: rows, error: null }
  } catch (err) {
    logger.error({ err }, 'listAdminUsers: DB-Fehler')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Admins konnten nicht geladen werden.' } }
  }
}

export async function createAdminUser(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  const parsed = createSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
  })
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => i.message).join(', ')
    return { data: null, error: { code: 'VALIDATION_ERROR', message: msg } }
  }

  const { name, email, password } = parsed.data

  try {
    const existing = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1)

    if (existing.length > 0) {
      return { data: null, error: { code: 'VALIDATION_ERROR', message: 'Diese E-Mail-Adresse wird bereits verwendet.' } }
    }

    const passwordHash = await hashPassword(password)
    await db.insert(adminUsers).values({ name, email, passwordHash })
    return { data: undefined, error: null }
  } catch (err) {
    logger.error({ err }, 'createAdminUser: DB-Fehler')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Admin konnte nicht erstellt werden.' } }
  }
}

export async function deleteAdminUser(id: string): Promise<ActionResult> {
  const currentId = await getCurrentAdminId()
  if (!currentId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }
  if (currentId === id) {
    return { data: null, error: { code: 'VALIDATION_ERROR', message: 'Du kannst deinen eigenen Account nicht löschen.' } }
  }

  try {
    // Atomic: only delete if at least 2 other admins exist (prevents race condition)
    const deleted = await db.transaction(async (tx) => {
      const [{ remaining }] = await tx
        .select({ remaining: count() })
        .from(adminUsers)
        .where(ne(adminUsers.id, id))
      if (Number(remaining) < 1) return null
      const [row] = await tx.delete(adminUsers).where(eq(adminUsers.id, id)).returning({ id: adminUsers.id })
      return row ?? null
    })

    if (!deleted) {
      return { data: null, error: { code: 'VALIDATION_ERROR', message: 'Der letzte Admin-Account kann nicht gelöscht werden.' } }
    }
    return { data: undefined, error: null }
  } catch (err) {
    logger.error({ err }, 'deleteAdminUser: DB-Fehler')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Admin konnte nicht gelöscht werden.' } }
  }
}
