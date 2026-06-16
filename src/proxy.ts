import { type NextRequest, NextResponse } from 'next/server'
import { verifySessionToken } from '@/lib/adminSession'
import { verifyGateToken } from '@/lib/siteGate'

const STATIC_EXT = /\.(png|jpg|jpeg|gif|webp|svg|ico|woff|woff2|ttf|otf)$/i

function isGatePublic(pathname: string): boolean {
  return (
    pathname === '/gate' ||
    pathname.startsWith('/gate/') ||
    pathname === '/datenschutz' ||
    pathname === '/impressum' ||
    pathname === '/api/health' ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/_vercel/') ||
    STATIC_EXT.test(pathname)
  )
}

export async function proxy(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl

  // ── 1. Gate-Check (gesamte Seite) ─────────────────────────────────────────
  if (!isGatePublic(pathname)) {
    const gateSecret = process.env.SITE_GATE_SECRET
    if (gateSecret) {
      const gateToken = req.cookies.get('site-gate')?.value
      const valid = gateToken ? await verifyGateToken(gateToken, gateSecret) : false
      if (!valid) {
        const loginUrl = req.nextUrl.clone()
        loginUrl.pathname = '/gate'
        loginUrl.searchParams.set('from', pathname)
        return NextResponse.redirect(loginUrl)
      }
    }
  }

  // ── 2. Admin-Check (/admin/* außer /admin/login) ───────────────────────────
  if (pathname.startsWith('/admin') && pathname !== '/admin/login' && !pathname.startsWith('/admin/login/')) {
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
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
