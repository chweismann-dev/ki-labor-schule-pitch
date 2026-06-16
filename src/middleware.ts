import { NextRequest, NextResponse } from 'next/server'
import { verifyGateToken } from '@/lib/siteGate'

function isPublic(pathname: string): boolean {
  return (
    pathname === '/gate' ||
    pathname.startsWith('/gate/') ||
    pathname === '/datenschutz' ||
    pathname === '/impressum' ||
    pathname === '/api/health' ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/_vercel/')
  )
}

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl

  if (isPublic(pathname)) return NextResponse.next()

  const secret = process.env.SITE_GATE_SECRET
  if (!secret) return NextResponse.next() // Kein Secret gesetzt → Gate deaktiviert

  const token = request.cookies.get('site-gate')?.value
  if (token && (await verifyGateToken(token, secret))) {
    return NextResponse.next()
  }

  const loginUrl = request.nextUrl.clone()
  loginUrl.pathname = '/gate'
  loginUrl.searchParams.set('from', pathname)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
