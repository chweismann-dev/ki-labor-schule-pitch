import { NextResponse } from 'next/server'
import { db } from '@/db/index'
import { sql } from 'drizzle-orm'

export const runtime = 'nodejs'

export async function GET(): Promise<NextResponse> {
  try {
    await db.execute(sql`SELECT 1`)
    return NextResponse.json({ status: 'ok', timestamp: new Date().toISOString() })
  } catch {
    return NextResponse.json({ status: 'error' }, { status: 503 })
  }
}
