import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const guard = await requireAdmin(supabase)
  if (!guard.ok) return guard.response

  const body = await req.json()
  const { name, type_id, description, province_id, city_id, district_id, detail_address } = body

  if (!name?.trim()) return NextResponse.json({ error: '店铺名称不能为空' }, { status: 422 })

  const { data, error } = await supabase
    .from('businesses')
    .insert({ name: name.trim(), type_id: type_id || null, description: description || null, province_id: province_id || null, city_id: city_id || null, district_id: district_id || null, detail_address: detail_address || null })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
