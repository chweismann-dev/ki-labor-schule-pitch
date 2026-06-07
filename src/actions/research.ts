'use server'

import { z } from 'zod'
import { db } from '@/db/index'
import { researchSessions, type ResearchSession } from '@/db/schema'
import { logger } from '@/lib/logger'

const schema = z.object({
  thema: z.string().max(1000, 'Thema darf maximal 1000 Zeichen haben'),
  module: z.array(z.string()).min(1, 'Mindestens ein Modul muss gewählt sein'),
})

type Result<T> = { data: T; error: null } | { data: null; error: { code: string; message: string } }

export async function createResearchSession(
  input: z.infer<typeof schema>,
): Promise<Result<ResearchSession>> {
  const parsed = schema.safeParse(input)
  if (!parsed.success) {
    return {
      data: null,
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message ?? 'Ungültige Eingabe' },
    }
  }

  try {
    const [session] = await db
      .insert(researchSessions)
      .values({ thema: parsed.data.thema, module: parsed.data.module })
      .returning()
    return { data: session, error: null }
  } catch (err) {
    logger.error({ err }, 'createResearchSession fehlgeschlagen')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Sitzung konnte nicht erstellt werden' } }
  }
}
