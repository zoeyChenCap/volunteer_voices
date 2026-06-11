import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

/**
 * Logs out the current user by clearing Supabase auth cookies.
 *
 * We do this server-side so cookie mutations are applied consistently (including httpOnly cookies).
 */
export async function POST() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  return NextResponse.redirect(new URL('/', process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'))
}
