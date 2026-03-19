import { NextResponse } from 'next/server'

type SupabaseLike = {
  auth: { getSession: () => Promise<{ data: { session: { user: { email?: string | null } } | null } }> }
  from: (table: string) => any
}

export async function requireAdmin(supabase: SupabaseLike) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    return { ok: false as const, response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const email = session.user.email
  if (!email) {
    return { ok: false as const, response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const { data: u, error } = await supabase
    .from('users')
    .select('admin')
    .eq('email', email)
    .single()

  if (error || !u?.admin) {
    return { ok: false as const, response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }

  return { ok: true as const, session }
}

