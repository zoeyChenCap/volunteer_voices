import { createClient } from '@/lib/supabase/server'
import { ensurePublicUser } from '@/lib/auth/ensurePublicUser'
import { NextRequest, NextResponse } from 'next/server'

/**
 * "My comment" mutation endpoints (edit/delete).
 *
 * Why this route exists:
 * - The app stores comments in `public.comments` with a numeric `user_id` referencing `public.users`.
 * - Supabase Auth user id is different, so we resolve the current caller to `public.users` by email.
 *
 * Safety rules:
 * - Only the author can edit/delete their own comment.
 * - Comments created by admins (`is_admin_submission`) are immutable for regular users.
 */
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

  // Resolve the current caller to a `public.users` id (auto-provision if missing).
  let userId: number | null = null
  const { data: publicUser } = await supabase
    .from('users')
    .select('id')
    .eq('email', session.user.email)
    .maybeSingle()

  userId = publicUser?.id ?? null

  if (!userId && session.user.email) {
    const ensured = await ensurePublicUser({
      email: session.user.email,
      name: (session.user.user_metadata as Record<string, unknown> | null)?.name as string | undefined,
    })
    if (!ensured.ok) {
      return NextResponse.json({ error: ensured.error }, { status: 500 })
    }
    const { data: publicUser2 } = await supabase
      .from('users')
      .select('id')
      .eq('email', session.user.email)
      .maybeSingle()
    userId = publicUser2?.id ?? null
  }

  if (!userId) {
    return NextResponse.json({ error: '用户信息异常，请重新登录' }, { status: 400 })
  }

  // Only allow editing own non-admin comments (defense-in-depth on top of RLS).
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
    .maybeSingle()

  let userId: number | null = publicUser?.id ?? null

  if (!userId && session.user.email) {
    const ensured = await ensurePublicUser({
      email: session.user.email,
      name: (session.user.user_metadata as Record<string, unknown> | null)?.name as string | undefined,
    })
    if (!ensured.ok) {
      return NextResponse.json({ error: ensured.error }, { status: 500 })
    }
    const { data: publicUser2 } = await supabase
      .from('users')
      .select('id')
      .eq('email', session.user.email)
      .maybeSingle()
    userId = publicUser2?.id ?? null
  }

  if (!userId) {
    return NextResponse.json({ error: '用户信息异常，请重新登录' }, { status: 400 })
  }

  // Same ownership/immutability rules as the edit endpoint.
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

