import { NextRequest } from 'next/server'
import { z } from 'zod'
import { db } from '@/db/index'
import { contentItems } from '@/db/schema'
import { inArray } from 'drizzle-orm'
import { renderLiteraturuebersicht, renderOnePager } from '@/lib/pdf/render'
import { createGeneratedDocument } from '@/actions/documents'
import { logger } from '@/lib/logger'

export const runtime = 'nodejs'

const bodySchema = z.object({
  sessionId: z.string().uuid(),
  typ: z.enum(['Literaturuebersicht', 'OnePager']),
  thema: z.string().min(1),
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

    const pdfBuffer =
      typ === 'OnePager'
        ? await renderOnePager(items, thema)
        : await renderLiteraturuebersicht(items, thema)

    const buffer = new Uint8Array(pdfBuffer)

    await createGeneratedDocument({ sessionId, typ })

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
