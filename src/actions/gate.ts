'use server'

import { timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '@/db/index'
import { siteSettings } from '@/db/schema'
import { verifyPassword } from '@/lib/adminPassword'
import { createGateToken } from '@/lib/siteGate'
import { checkRateLimit } from '@/lib/rateLimit'
import { logger } from '@/lib/logger'
import { headers } from 'next/headers'

const gateSchema = z.object({
  password: z.string().min(1).max(200),
  from: z.string().optional(),
})

export type GateState = { error: string } | null

export async function unlockSiteGate(prev: GateState, formData: FormData): Promise<GateState> {
  const headersList = await headers()
  const ip =
    headersList.get('x-real-ip') ??
    headersList.get('x-forwarded-for')?.split(',').at(0)?.trim() ??
    'unknown'

  const rl = checkRateLimit(`site-gate:${ip}`, 10)
  if (!rl.allowed) {
    return { error: 'Zu viele Versuche. Bitte kurz warten.' }
  }

  const parsed = gateSchema.safeParse({
    password: formData.get('password'),
    from: formData.get('from'),
  })
  if (!parsed.success) return { error: 'Ungültige Eingabe.' }

  const { password, from } = parsed.data

  const secret = process.env.SITE_GATE_SECRET ?? ''
  if (!secret) {
    logger.error('SITE_GATE_SECRET fehlt in den Umgebungsvariablen')
    return { error: 'Konfigurationsfehler – bitte Administrator kontaktieren.' }
  }

  // DB-Passwort hat Vorrang vor Env-Var (Admin kann es überschreiben)
  const [dbSetting] = await db
    .select({ value: siteSettings.value })
    .from(siteSettings)
    .where(eq(siteSettings.key, 'gate_password'))
    .limit(1)

  let match: boolean
  if (dbSetting) {
    match = await verifyPassword(password, dbSetting.value)
  } else {
    const expected = process.env.SITE_GATE_PASSWORD ?? ''
    if (!expected) {
      logger.error('SITE_GATE_PASSWORD fehlt in den Umgebungsvariablen')
      return { error: 'Konfigurationsfehler – bitte Administrator kontaktieren.' }
    }
    const bufA = Buffer.from(password)
    const bufB = Buffer.from(expected)
    match = bufA.length === bufB.length && timingSafeEqual(bufA, bufB)
  }

  if (!match) {
    logger.warn({ ip }, 'Fehlgeschlagener Site-Gate-Versuch')
    return { error: 'Falsches Passwort.' }
  }

  const token = await createGateToken(secret)
  const cookieStore = await cookies()
  cookieStore.set('site-gate', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  })

  const destination = from && from.startsWith('/') && !from.startsWith('//') ? from : '/'
  redirect(destination)
}
