import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Protects `/admin/*` routes at the edge.
 *
 * Responsibilities:
 * - Ensures the requester has a valid Supabase auth session cookie.
 * - Performs an app-level "is admin" check against `public.users`.
 *
 * Notes:
 * - We must propagate any auth cookie updates onto the response, otherwise session refreshes
 *   performed by Supabase won't reach the browser.
 * - This middleware is intentionally scoped to admin routes only (see `config.matcher`).
 */
export async function middleware(req: NextRequest) {
  const res = NextResponse.next()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return req.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            req.cookies.set(name, value)
            res.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // Admin routes must be admin users. We use email as the join key for `public.users`.
  const email = session.user.email
  if (!email) {
    return NextResponse.redirect(new URL('/', req.url))
  }

  const { data: u } = await supabase.from('users').select('admin').eq('email', email).single()
  if (!u?.admin) {
    return NextResponse.redirect(new URL('/', req.url))
  }

  return res
}

export const config = {
  matcher: ['/admin/:path*'],
}
