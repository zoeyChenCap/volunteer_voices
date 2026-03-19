import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ city_id: string }> }
) {
  const { city_id } = await params
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('districts')
    .select('id, name')
    .eq('city_id', city_id)
    .order('name')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
