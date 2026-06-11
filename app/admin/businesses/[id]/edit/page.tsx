import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import BusinessForm from '@/components/admin/BusinessForm'

export const metadata = { title: '编辑店铺 — 管理后台' }

/**
 * Admin "edit business" page.
 *
 * Data:
 * - Loads the target business row.
 * - Loads reference data (`types`, `provinces`) for the edit form dropdowns.
 *
 * Notes:
 * - `BusinessForm` encapsulates both create and edit flows, depending on whether `business` is passed.
 */
export default async function EditBusinessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: biz }, { data: types }, { data: provinces }] = await Promise.all([
    supabase.from('businesses').select('*').eq('id', id).single(),
    supabase.from('types').select('id, name').order('created_at', { ascending: true }),
    supabase.from('provinces').select('id, name').order('name'),
  ])

  if (!biz) notFound()

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>编辑店铺</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href={`/admin/businesses/${id}`} className="admin-btn admin-btn-secondary">← 查看详情</Link>
        </div>
      </div>
      <BusinessForm types={types ?? []} provinces={provinces ?? []} business={biz} />
    </div>
  )
}
