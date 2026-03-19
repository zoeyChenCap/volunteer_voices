import { createClient } from '@/lib/supabase/server'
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

  // Check if email already exists in public.users
  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('email', email.trim())
    .single()

  if (existing) {
    return NextResponse.json({ error: '该邮箱已被注册' }, { status: 409 })
  }

  // Create Supabase Auth account
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { name: name.trim() } },
  })

  if (authError) {
    return NextResponse.json({ error: authError.message }, { status: 400 })
  }

  // Create record in public.users
  const { error: dbError } = await supabase.from('users').insert({
    name: name.trim(),
    email: email.trim(),
    admin: false,
  })

  if (dbError) {
    // Rollback: delete auth user if db insert fails
    await supabase.auth.admin.deleteUser(authData.user!.id)
    return NextResponse.json({ error: '注册失败，请重试' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
