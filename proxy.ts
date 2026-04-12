import { NextRequest, NextResponse } from 'next/server'

// ============================================================
// Auth Proxy
// Redirects unauthenticated users to /login.
// Checks for the lyric2lang-user cookie (set on login/signup).
// ============================================================

// Routes that do NOT require authentication
const PUBLIC_PATHS = ['/login', '/signup']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public routes through
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next()
  }

  // Allow Next.js internals and static files through
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  const session = request.cookies.get('lyric2lang-user')
  if (!session) {
    const res = NextResponse.redirect(new URL('/login', request.url))
    res.headers.set('ngrok-skip-browser-warning', '1')
    return res
  }

  const response = NextResponse.next()
  response.headers.set('ngrok-skip-browser-warning', '1')
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
