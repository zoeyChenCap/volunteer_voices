import { createRouteClient } from '@/lib/supabase/route'
import { ensurePublicUser } from '@/lib/auth/ensurePublicUser'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createRouteClient()

    // Ensure the JWT/session is hydrated on the server client.
    const { data: { session }, error: sessionErr } = await supabase.auth.getSession()
    if (sessionErr) console.error('Auth getSession error:', sessionErr)
    const authEmail = session?.user?.email
    if (!authEmail) {
      return NextResponse.json({ error: '请先登录后再提交' }, { status: 401 })
    }

    // Validate that PostgREST sees the authenticated user (RLS/JWT forwarding).
    // If this fails, it means the request is effectively anonymous at the DB layer.
    const { data: publicUser, error: publicUserError } = await supabase
      .from('users')
      .select('id,email')
      .eq('email', authEmail)
      .single()

    let userId = publicUser?.id ?? null
    if (!userId) {
      const ensured = await ensurePublicUser({
        email: authEmail,
        name: (session?.user?.user_metadata as Record<string, unknown> | null)?.name as string | undefined,
      })
      if (!ensured.ok) {
        return NextResponse.json({ error: ensured.error }, { status: 500 })
      }

      const { data: publicUser2 } = await supabase
        .from('users')
        .select('id')
        .eq('email', authEmail)
        .maybeSingle()
      userId = publicUser2?.id ?? null
    }

    if (!userId) {
      console.error('Public user lookup error:', publicUserError)
      return NextResponse.json(
        {
          error: '用户信息读取失败（请重新登录后再试）',
          details: publicUserError?.message,
          code: (publicUserError as any)?.code,
          hint: (publicUserError as any)?.hint,
        },
        { status: 403 },
      )
    }

    const body = await req.json()
    const { name, type_id, description, province_id, city_id, district_id, detail_address, grade, recommend, detail } = body

    if (!name?.trim()) {
      return NextResponse.json({ error: '请填写店铺名称' }, { status: 400 })
    }
    if (!type_id) {
      return NextResponse.json({ error: '请选择店铺类型' }, { status: 400 })
    }
    if (!province_id || !city_id) {
      return NextResponse.json({ error: '请选择所在地区（省/市）' }, { status: 400 })
    }

    // Conditional required: description when type is “其他”
    const { data: typeRow, error: typeError } = await supabase
      .from('types')
      .select('name')
      .eq('id', type_id)
      .single()
    if (typeError) {
      console.error('Type fetch error:', typeError)
      return NextResponse.json({ error: '类型信息读取失败，请重试' }, { status: 500 })
    }
    if (typeRow?.name === '其他' && !description?.trim()) {
      return NextResponse.json({ error: '店铺类型为“其他”时，请在店铺简介中简单说明该店的业务' }, { status: 400 })
    }
    if (!detail?.trim()) {
      return NextResponse.json({ error: '请填写详细评价' }, { status: 400 })
    }
    if (recommend === null || recommend === undefined) {
      return NextResponse.json({ error: '请选择是否推荐' }, { status: 400 })
    }

    // Create business with status='pending' (awaiting admin approval)
    const { data: newBusiness, error: bizError } = await supabase
      .from('businesses')
      .insert({
        name: name.trim(),
        type_id,
        description: description?.trim() ? description.trim() : null,
        province_id,
        city_id,
        district_id: district_id || null,
        detail_address: detail_address || '',
        status: 'pending',
      })
      .select('id')
      .single()

    if (bizError || !newBusiness) {
      console.error('Business creation error:', bizError)
      const bizErr = bizError as unknown as {
        code?: string
        details?: string
        hint?: string
        message?: string
      }
      const isRlsError = bizErr.code === '42501'
      return NextResponse.json(
        {
          error: isRlsError
            ? '提交失败：您没有权限添加该店铺（可能需要管理员审核后才可展示）。请稍后重试。'
            : bizErr.message ?? '添加店铺失败，请重试',
          code: bizErr.code,
          details: bizErr.details,
          hint: bizErr.hint,
        },
        { status: 500 }
      )
    }

    // Create the comment linked to the new business
    const { error: commentError } = await supabase
      .from('comments')
      .insert({
        business_id: newBusiness.id,
        user_id: userId,
        is_admin_submission: false,
        grade: grade ?? null,
        recommend,
        detail: detail.trim(),
      })

    if (commentError) {
      console.error('Comment creation error:', commentError)
      const commentErr = commentError as unknown as {
        code?: string
        details?: string
        hint?: string
        message?: string
      }
      const isRlsError = commentErr.code === '42501'
      return NextResponse.json(
        {
          error: isRlsError
            ? '提交失败：您没有权限提交该评价（RLS 拒绝）。请稍后重试。'
            : commentErr.message ?? '提交评价失败，请重试',
          code: commentErr.code,
          details: commentErr.details,
          hint: commentErr.hint,
        },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, businessId: newBusiness.id })
  } catch (e) {
    console.error('Unhandled /api/user/businesses error:', e)
    const message = e instanceof Error ? e.message : 'Server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
