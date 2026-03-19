import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { NextRequest, NextResponse } from 'next/server'

const HISTORICAL_REVIEWER_EMAIL = 'historical@volunteer-reviews.com'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const guard = await requireAdmin(supabase)
  if (!guard.ok) return guard.response

  const { id: businessId } = await params
  const { grade, recommend, detail } = await req.json()

  // Find historical reviewer
  const { data: historicalUser } = await supabase
    .from('users')
    .select('id')
    .eq('email', HISTORICAL_REVIEWER_EMAIL)
    .single()

  const userId = historicalUser?.id ?? null

  const { data, error } = await supabase
    .from('comments')
    .insert({
      grade: grade ?? null,
      recommend,
      detail,
      business_id: Number(businessId),
      user_id: userId,
      is_admin_submission: true,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
