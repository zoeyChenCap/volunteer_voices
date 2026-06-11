import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { ensurePublicUser } from '@/lib/auth/ensurePublicUser'
import { NextRequest, NextResponse } from 'next/server'

/**
 * Registers a new user.
 *
 * Flow:
 * - Creates the Supabase Auth account (email+password).
 * - Ensures a corresponding row exists in `public.users`, which the app uses for domain data joins
 *   (e.g. comments/business ownership) and admin checks.
 *
 * Rollback:
 * - If we fail to provision `public.users`, we delete the auth user (requires service role).
 */
export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json()

  if (!name?.trim() || !email?.trim() || !password) {
    return NextResponse.json({ error: '请填写所有必填项' }, { status: 400 })
  }
  if (password.length < 6) {
    return NextResponse.json({ error: '密码至少需要6位' }, { status: 400 })
  }

  const supabase = await createClient()
  const admin = createAdminClient()

  // We treat `public.users.email` as a unique identifier at the app level.
  const emailTrimmed = email.trim()
  const nameTrimmed = name.trim()

  const { data: existing } = await (admin ?? supabase)
    .from('users')
    .select('id')
    .eq('email', emailTrimmed)
    .maybeSingle()

  if (existing) {
    return NextResponse.json({ error: '该邮箱已被注册' }, { status: 409 })
  }

  // Create Supabase Auth account
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: emailTrimmed,
    password,
    options: { data: { name: nameTrimmed } },
  })

  if (authError) {
    return NextResponse.json({ error: authError.message }, { status: 400 })
  }

  // Ensure `public.users` exists for app-domain joins (separate from Supabase Auth user table).
  const ensured = await ensurePublicUser({ email: emailTrimmed, name: nameTrimmed })
  if (!ensured.ok) {
    // Rollback: delete auth user if we can't create public profile
    if (admin && authData.user?.id) {
      await admin.auth.admin.deleteUser(authData.user.id)
    }
    return NextResponse.json({ error: ensured.error }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
