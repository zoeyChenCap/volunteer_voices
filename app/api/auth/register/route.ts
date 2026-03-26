import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextRequest, NextResponse } from 'next/server'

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

  // Check if email already exists in public.users
  const emailTrimmed = email.trim()
  const nameTrimmed = name.trim()

  const existingQuery = (admin ?? supabase)
    .from('users')
    .select('id')
    .eq('email', emailTrimmed)
    .maybeSingle()

  const { data: existing } = await existingQuery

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

  // Create record in public.users
  if (!admin) {
    return NextResponse.json(
      { error: '服务器未配置 SUPABASE_SERVICE_ROLE_KEY，无法完成注册' },
      { status: 500 },
    )
  }

  const { error: dbError } = await admin.from('users').insert({
    name: nameTrimmed,
    email: emailTrimmed,
    admin: false,
  })

  if (dbError) {
    // Rollback: delete auth user if db insert fails
    const userId = authData.user?.id
    if (userId) {
      await admin.auth.admin.deleteUser(userId)
    }
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
