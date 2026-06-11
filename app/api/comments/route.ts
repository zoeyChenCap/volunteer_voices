import { createRouteClient } from '@/lib/supabase/route'
import { ensurePublicUser } from '@/lib/auth/ensurePublicUser'
import { NextResponse } from 'next/server'

/**
 * Creates a new comment/review for a business.
 *
 * Key constraints implemented here:
 * - Requires a logged-in Supabase Auth user.
 * - Maps Auth user → `public.users` row by email (auto-provisioned if missing).
 * - Rate limits:
 *   - At most 1 comment per business per day per user (Asia/Shanghai day boundary).
 *   - At most 5 comments per day per user.
 *
 * Important: UI should mirror these rules, but this route is the source of truth.
 */
function getShanghaiStartOfTodayISO(now = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  // en-CA yields YYYY-MM-DD
  const ymd = fmt.format(now)
  return new Date(`${ymd}T00:00:00+08:00`).toISOString()
}

export async function POST(req: Request) {
  const supabase = await createRouteClient()

  // Must be logged in; we also rely on email as the stable identifier for `public.users`.
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) {
    return NextResponse.json({ error: '请先登录后再提交评价', needLogin: true }, { status: 401 })
  }

  const body = await req.json()
  const { business_id, grade, recommend, detail } = body

  if (!business_id || recommend === undefined || !detail?.trim()) {
    return NextResponse.json({ error: '缺少必填字段' }, { status: 400 })
  }

  if (detail.trim().length < 15) {
    return NextResponse.json({ error: '详细评价至少需要 15 个字，请写得具体一些' }, { status: 400 })
  }

  // Find user in `public.users` by email (auto-provision if missing).
  let userId: number | null = null

  const { data: publicUser } = await supabase
    .from('users')
    .select('id')
    .eq('email', user.email)
    .maybeSingle()

  userId = publicUser?.id ?? null

  if (!userId) {
    const ensured = await ensurePublicUser({
      email: user.email,
      name: (user.user_metadata as Record<string, unknown> | null)?.name as string | undefined,
    })
    if (!ensured.ok) {
      return NextResponse.json({ error: ensured.error }, { status: 500 })
    }

    const { data: publicUser2 } = await supabase
      .from('users')
      .select('id')
      .eq('email', user.email)
      .maybeSingle()

    userId = publicUser2?.id ?? null
  }

  if (!userId) {
    return NextResponse.json({ error: '用户信息异常，请重新登录' }, { status: 400 })
  }

  // 限制 1：同一用户一天内对同一店铺只允许一条评论
  const todayISO = getShanghaiStartOfTodayISO()

  const { data: existingToday, error: existingTodayError } = await supabase
    .from('comments')
    .select('id')
    .eq('business_id', business_id)
    .eq('user_id', userId)
    .gte('created_at', todayISO)
    .limit(1)

  if (existingTodayError) {
    return NextResponse.json({ error: '系统错误，请稍后重试' }, { status: 500 })
  }

  if (existingToday && existingToday.length > 0) {
    return NextResponse.json(
      { error: '今天你已经对该店铺发表过评价，如需补充请在原有评价基础上修改，而不是重复提交。' },
      { status: 400 },
    )
  }

  // 限制 2：同一用户每天最多 5 条评论
  const { count: todayCount, error: countError } = await supabase
    .from('comments')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', todayISO)

  if (countError) {
    return NextResponse.json({ error: '系统错误，请稍后重试' }, { status: 500 })
  }

  if ((todayCount ?? 0) >= 5) {
    return NextResponse.json(
      { error: '今天你的评价数量已达到上限（5 条），请明天再来提交新的评价。' },
      { status: 400 },
    )
  }

  const { error } = await supabase.from('comments').insert({
    business_id,
    user_id: userId,
    is_admin_submission: false,
    grade: grade !== '' && grade !== null ? parseInt(grade, 10) : null,
    recommend: recommend === 'true' || recommend === true,
    detail: detail.trim(),
  })

  if (error) {
    const isRlsError = (error as any)?.code === '42501'
    return NextResponse.json(
      {
        error: isRlsError
          ? '提交失败：您没有权限提交该评价。请稍后重试。'
          : error.message,
      },
      { status: 500 },
    )
  }
  return NextResponse.json({ success: true })
}
