import { type NextRequest, NextResponse } from 'next/server'
import { verifySessionToken } from '@/lib/adminSession'

const PUBLIC_PATHS = ['/admin/login']

export async function middleware(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl

  if (!pathname.startsWith('/admin')) return NextResponse.next()
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'))) {
    return NextResponse.next()
  }

  const token = req.cookies.get('admin-session')?.value
  const secret = process.env.ADMIN_SESSION_SECRET

  if (!token || !secret) {
    return NextResponse.redirect(new URL('/admin/login', req.url))
  }

  const session = await verifySessionToken(token, secret)
  if (!session) {
    const res = NextResponse.redirect(new URL('/admin/login', req.url))
    res.cookies.delete('admin-session')
    return res
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
