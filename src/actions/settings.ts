'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { db } from '@/db/index'
import { siteSettings } from '@/db/schema'
import { hashPassword } from '@/lib/adminPassword'
import { getCurrentAdminId } from '@/actions/auth'
import { logger } from '@/lib/logger'
import type { ActionResult } from '@/lib/actionResult'

const gatePasswordSchema = z.string().min(4).max(200)

export async function updateGatePassword(password: string): Promise<ActionResult> {
  const adminId = await getCurrentAdminId()
  if (!adminId) return { data: null, error: { code: 'UNAUTHORIZED', message: 'Nicht autorisiert' } }

  const parsed = gatePasswordSchema.safeParse(password)
  if (!parsed.success) {
    return { data: null, error: { code: 'VALIDATION_ERROR', message: 'Zugangscode muss 4–200 Zeichen lang sein.' } }
  }

  try {
    const hash = await hashPassword(parsed.data)
    await db
      .insert(siteSettings)
      .values({ key: 'gate_password', value: hash })
      .onConflictDoUpdate({ target: siteSettings.key, set: { value: hash, updatedAt: new Date() } })
    revalidatePath('/admin/settings')
    return { data: undefined, error: null }
  } catch (err) {
    logger.error({ err }, 'updateGatePassword: DB-Fehler')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Speichern fehlgeschlagen.' } }
  }
}
