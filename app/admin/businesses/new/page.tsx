import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import BusinessForm from '@/components/admin/BusinessForm'

export const metadata = { title: '新建店铺 — 管理后台' }

/**
 * Admin "create business" page.
 *
 * Data:
 * - Fetches reference data (`types`, `provinces`) for `BusinessForm`.
 *
 * Notes:
 * - The actual create mutation is handled by `BusinessForm` via admin API routes.
 */
export default async function NewBusinessPage() {
  const supabase = await createClient()
  const [{ data: types }, { data: provinces }] = await Promise.all([
    supabase.from('types').select('id, name').order('created_at', { ascending: true }),
    supabase.from('provinces').select('id, name').order('name'),
  ])

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>新建店铺</h1>
        <Link href="/admin/businesses" className="admin-btn admin-btn-secondary">← 返回列表</Link>
      </div>
      <BusinessForm types={types ?? []} provinces={provinces ?? []} />
    </div>
  )
}
