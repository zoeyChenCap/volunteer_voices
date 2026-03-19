import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: '请先登录后再编辑评价' }, { status: 401 })

  const { id } = await params
  const { grade, recommend, detail } = await req.json()

  const trimmed = (detail ?? '').trim()
  if (!trimmed) {
    return NextResponse.json({ error: '详细评价不能为空' }, { status: 400 })
  }
  if (trimmed.length < 15) {
    return NextResponse.json({ error: '详细评价至少需要 15 个字，请写得具体一些' }, { status: 400 })
  }

  // Find current user id
  const { data: publicUser } = await supabase
    .from('users')
    .select('id')
    .eq('email', session.user.email)
    .single()

  if (!publicUser) {
    return NextResponse.json({ error: '用户信息异常，请重新登录' }, { status: 400 })
  }

  const userId = publicUser.id

  // Only allow editing own non-admin comments
  const { data: existing } = await supabase
    .from('comments')
    .select('id, user_id, is_admin_submission')
    .eq('id', id)
    .single()

  if (!existing || existing.user_id !== userId || existing.is_admin_submission) {
    return NextResponse.json({ error: '你没有权限编辑这条评价' }, { status: 403 })
  }

  const { data, error } = await supabase
    .from('comments')
    .update({
      grade: grade !== '' && grade !== null ? Number(grade) : null,
      recommend,
      detail: trimmed,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: '请先登录后再删除评价' }, { status: 401 })

  const { id } = await params

  const { data: publicUser } = await supabase
    .from('users')
    .select('id')
    .eq('email', session.user.email)
    .single()

  if (!publicUser) {
    return NextResponse.json({ error: '用户信息异常，请重新登录' }, { status: 400 })
  }

  const userId = publicUser.id

  const { data: existing } = await supabase
    .from('comments')
    .select('id, user_id, is_admin_submission')
    .eq('id', id)
    .single()

  if (!existing || existing.user_id !== userId || existing.is_admin_submission) {
    return NextResponse.json({ error: '你没有权限删除这条评价' }, { status: 403 })
  }

  const { error } = await supabase.from('comments').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ success: true })
}

