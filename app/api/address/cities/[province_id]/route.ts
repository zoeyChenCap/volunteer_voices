import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ province_id: string }> }
) {
  const { province_id } = await params
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('cities')
    .select('id, name')
    .eq('province_id', province_id)
    .order('name')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
