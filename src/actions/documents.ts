'use server'

import { z } from 'zod'
import { db } from '@/db/index'
import { generatedDocuments, type GeneratedDocument } from '@/db/schema'
import { logger } from '@/lib/logger'
import type { ActionResult } from '@/lib/actionResult'

const schema = z.object({
  sessionId: z.string().uuid(),
  typ: z.enum(['Literaturuebersicht', 'OnePager', 'Fortbildungsplan']),
})

export async function createGeneratedDocument(
  input: z.infer<typeof schema>,
): Promise<ActionResult<GeneratedDocument>> {
  const parsed = schema.safeParse(input)
  if (!parsed.success) {
    return { data: null, error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message ?? 'Ungültige Eingabe' } }
  }

  try {
    const [doc] = await db
      .insert(generatedDocuments)
      .values({ sessionId: parsed.data.sessionId, typ: parsed.data.typ })
      .returning()
    return { data: doc, error: null }
  } catch (err) {
    logger.error({ err }, 'createGeneratedDocument fehlgeschlagen')
    return { data: null, error: { code: 'INTERNAL_ERROR', message: 'Dokument konnte nicht gespeichert werden' } }
  }
}
