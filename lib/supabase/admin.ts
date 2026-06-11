import 'server-only'

import { createClient } from '@supabase/supabase-js'

/**
 * Creates a Supabase admin client (service role).
 *
 * Use cases:
 * - Privileged operations that bypass RLS (e.g. rollback auth user creation, admin dashboards).
 *
 * Safety:
 * - Must never be imported into client components; `server-only` enforces this at build time.
 * - Returns `null` when service credentials are not configured, so callers can fall back to anon client
 *   for non-privileged reads.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE

  if (!url || !serviceKey) return null

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}

