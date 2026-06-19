'use server'

import { timingSafeEqual } from 'crypto'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '@/db/index'
import { adminUsers } from '@/db/schema'
import { hashPassword, verifyPassword } from '@/lib/adminPassword'
import { createSessionToken, verifySessionToken } from '@/lib/adminSession'
import { checkRateLimit } from '@/lib/rateLimit'
import { logger } from '@/lib/logger'

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) {
    // Consume equal time even when lengths differ
    timingSafeEqual(bufA, bufA)
    return false
  }
  return timingSafeEqual(bufA, bufB)
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
})

export type LoginState = { error: string } | null

export async function loginAdmin(prev: LoginState, formData: FormData): Promise<LoginState> {
  const headersList = await headers()
  const ip =
    headersList.get('x-real-ip') ??
    headersList.get('x-forwarded-for')?.split(',').at(-1)?.trim() ??
    'unknown'
  const rl = checkRateLimit(`admin-login:${ip}`, 5)
  if (!rl.allowed) {
    return { error: 'Zu viele Anmeldeversuche. Bitte kurz warten.' }
  }

  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })
  if (!parsed.success) {
    return { error: 'E-Mail oder Passwort ungültig.' }
  }

  const { email, password } = parsed.data

  // Bootstrap: erste Admin-Einrichtung wenn keine Admins existieren
  const existing = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1)

  if (existing.length === 0) {
    const bootstrapEmail = process.env.ADMIN_BOOTSTRAP_EMAIL
    const bootstrapPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD

    if (!bootstrapEmail || !bootstrapPassword) {
      logger.error('Admin-Bootstrap-Credentials fehlen in .env.local')
      return { error: 'Keine Admin-Konfiguration vorhanden. ADMIN_BOOTSTRAP_* in .env.local setzen.' }
    }

    const emailMatch = timingSafeStringEqual(email, bootstrapEmail)
    const passwordMatch = timingSafeStringEqual(password, bootstrapPassword)
    if (!emailMatch || !passwordMatch) {
      return { error: 'E-Mail oder Passwort falsch.' }
    }

    const passwordHash = await hashPassword(bootstrapPassword)
    try {
      const [newAdmin] = await db
        .insert(adminUsers)
        .values({ name: 'Admin', email: bootstrapEmail, passwordHash })
        .returning({ id: adminUsers.id })

      await createAndSetSession(newAdmin.id)
    } catch (err: unknown) {
      if (err instanceof Error && (err.message.includes('unique') || (err as { code?: string }).code === '23505')) {
        return { error: 'Admin wurde bereits eingerichtet. Bitte erneut versuchen.' }
      }
      logger.error({ err }, 'Bootstrap-Admin-Insert fehlgeschlagen')
      return { error: 'Interner Fehler bei der Admin-Einrichtung.' }
    }
    redirect('/admin')
  }

  const [admin] = await db
    .select({ id: adminUsers.id, passwordHash: adminUsers.passwordHash })
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1)

  if (!admin) {
    return { error: 'E-Mail oder Passwort falsch.' }
  }

  const valid = await verifyPassword(password, admin.passwordHash)
  if (!valid) {
    return { error: 'E-Mail oder Passwort falsch.' }
  }

  await createAndSetSession(admin.id)
  redirect('/admin')
}

async function createAndSetSession(userId: string): Promise<void> {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) throw new Error('ADMIN_SESSION_SECRET fehlt in den Umgebungsvariablen')
  const token = await createSessionToken(userId, secret)
  const cookieStore = await cookies()
  cookieStore.set('admin-session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24,
    path: '/admin',
  })
}

export async function logoutAdmin(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete('admin-session')
  redirect('/admin/login')
}

export async function getCurrentAdminId(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('admin-session')?.value
  if (!token) return null
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) return null
  const session = await verifySessionToken(token, secret)
  return session?.userId ?? null
}
