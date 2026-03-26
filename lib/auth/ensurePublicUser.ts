import 'server-only'

import { createAdminClient } from '@/lib/supabase/admin'

function defaultNameFromEmail(email: string) {
  const at = email.indexOf('@')
  if (at <= 0) return email
  return email.slice(0, at)
}

export async function ensurePublicUser(params: { email: string; name?: string | null }) {
  const admin = createAdminClient()
  if (!admin) {
    return { ok: false as const, error: '服务器未配置 SUPABASE_SERVICE_ROLE_KEY，无法写入用户资料' }
  }

  const email = params.email.trim().toLowerCase()
  const now = new Date().toISOString()
  const name = (params.name ?? '').trim() || defaultNameFromEmail(email)

  const { data: existing, error: existingErr } = await admin
    .from('users')
    .select('id')
    .eq('email', email)
    .maybeSingle()

  if (existingErr) {
    return { ok: false as const, error: existingErr.message }
  }
  if (existing?.id) {
    return { ok: true as const, userId: existing.id }
  }

  const { data: inserted, error: insertErr } = await admin
    .from('users')
    .insert({
      name,
      email,
      admin: false,
      created_at: now,
      updated_at: now,
    })
    .select('id')
    .single()

  if (!insertErr && inserted?.id) {
    return { ok: true as const, userId: inserted.id }
  }

  // If insertion failed (e.g. unique conflict), try a final read.
  const { data: existing2 } = await admin
    .from('users')
    .select('id')
    .eq('email', email)
    .maybeSingle()

  if (existing2?.id) {
    return { ok: true as const, userId: existing2.id }
  }

  return { ok: false as const, error: insertErr?.message ?? '写入用户资料失败' }
}

