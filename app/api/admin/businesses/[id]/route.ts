import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { NextRequest, NextResponse } from 'next/server'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const guard = await requireAdmin(supabase)
  if (!guard.ok) return guard.response

  const { id } = await params
  const body = await req.json()
  const { name, type_id, description, province_id, city_id, district_id, detail_address } = body

  if (!name?.trim()) return NextResponse.json({ error: '店铺名称不能为空' }, { status: 422 })

  const { data, error } = await supabase
    .from('businesses')
    .update({ name: name.trim(), type_id: type_id || null, description: description || null, province_id: province_id || null, city_id: city_id || null, district_id: district_id || null, detail_address: detail_address || null })
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const guard = await requireAdmin(supabase)
  if (!guard.ok) return guard.response

  const { id } = await params
  const { status } = await req.json()

  if (!['approved', 'pending', 'rejected'].includes(status)) {
    return NextResponse.json({ error: '无效的状态值' }, { status: 422 })
  }

  const { error } = await supabase.from('businesses').update({ status }).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const guard = await requireAdmin(supabase)
  if (!guard.ok) return guard.response

  const { id } = await params

  // Delete comments first (cascade)
  await supabase.from('comments').delete().eq('business_id', id)
  const { error } = await supabase.from('businesses').delete().eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
