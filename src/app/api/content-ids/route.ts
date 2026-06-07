import { NextRequest } from 'next/server'
import { db } from '@/db/index'
import { contentItems, modulEnum } from '@/db/schema'
import { inArray } from 'drizzle-orm'
import { checkRateLimit } from '@/lib/rateLimit'

export const runtime = 'nodejs'

export async function GET(req: NextRequest): Promise<Response> {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? req.headers.get('x-real-ip') ?? 'unknown'
  const rl = checkRateLimit(ip)
  if (!rl.allowed) {
    return Response.json({ ids: [] }, {
      status: 429,
      headers: { 'Retry-After': String(rl.retryAfter ?? 60) },
    })
  }

  const modulesParam = req.nextUrl.searchParams.get('modules')
  const modules = modulesParam ? modulesParam.split(',').filter(Boolean) : []

  if (modules.length === 0) return Response.json({ ids: [] })

  const validModules = modules.filter((m): m is typeof modulEnum.enumValues[number] =>
    ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'].includes(m),
  )

  const items = await db
    .select({ id: contentItems.id })
    .from(contentItems)
    .where(inArray(contentItems.modul, validModules))

  return Response.json({ ids: items.map((i) => i.id) })
}
