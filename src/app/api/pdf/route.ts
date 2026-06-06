import { NextRequest } from 'next/server'
import { z } from 'zod'
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { inArray } from 'drizzle-orm'
import { renderLiteraturuebersicht, renderOnePager, renderFortbildungsplan } from '@/lib/pdf/render'
import { createGeneratedDocument } from '@/actions/documents'
import { logger } from '@/lib/logger'

export const runtime = 'nodejs'

const bodySchema = z.object({
  sessionId: z.string().uuid(),
  typ: z.enum(['Literaturuebersicht', 'OnePager', 'Fortbildungsplan']),
  thema: z.string(),
  itemIds: z.array(z.string().uuid()).min(1),
})

export async function POST(req: NextRequest): Promise<Response> {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return new Response('VALIDATION_ERROR', { status: 400 })
  }

  const { sessionId, typ, thema, itemIds } = parsed.data

  try {
    const items = await db.select().from(contentItems).where(inArray(contentItems.id, itemIds))

    let pdfBuffer: Buffer
    if (typ === 'OnePager') {
      pdfBuffer = await renderOnePager(items, thema)
    } else if (typ === 'Fortbildungsplan') {
      pdfBuffer = await renderFortbildungsplan(items, thema)
    } else {
      pdfBuffer = await renderLiteraturuebersicht(items, thema)
    }

    const buffer = new Uint8Array(pdfBuffer)

    // Nur Literaturuebersicht und OnePager in DB speichern (Fortbildungsplan hat kein DB-Enum)
    if (typ !== 'Fortbildungsplan') {
      await createGeneratedDocument({ sessionId, typ })
    }

    return new Response(buffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${typ}-${Date.now()}.pdf"`,
      },
    })
  } catch (err) {
    logger.error({ err }, 'PDF-Generierung fehlgeschlagen')
    return new Response('INTERNAL_ERROR', { status: 500 })
  }
}
