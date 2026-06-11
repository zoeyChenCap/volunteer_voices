import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import DeleteButton from '@/components/admin/DeleteButton'
import AdminBackButton from '@/components/admin/AdminBackButton'

/**
 * Admin business detail page.
 *
 * Data:
 * - Shows the full business record (including type and location joins).
 * - Lists all comments for this business with the associated author identity.
 *
 * Actions:
 * - View in frontend, edit, delete business.
 * - Add/edit/delete comments in the context of this business.
 */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('businesses').select('name').eq('id', id).single()
  return { title: `${data?.name ?? '店铺详情'} — 管理后台` }
}

function GradeBadge({ grade }: { grade: number | null }) {
  if (!grade) return <span className="admin-grade-badge admin-grade-none">未评分</span>
  const cls = `admin-grade-badge admin-grade-${grade}`
  const labels: Record<number, string> = { 1: '很差', 2: '较差', 3: '一般', 4: '较好', 5: '很好' }
  return <span className={cls}>{grade}分 {labels[grade]}</span>
}

export default async function AdminBusinessDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: biz, error } = await supabase
    .from('businesses')
    .select('*, types:type_id(name), provinces:province_id(name), cities:city_id(name), districts:district_id(name)')
    .eq('id', id)
    .single()

  if (error || !biz) notFound()

  const { data: comments } = await supabase
    .from('comments')
    .select('*, users:user_id(name, email)')
    .eq('business_id', id)
    .order('created_at', { ascending: false })

  const type = Array.isArray(biz.types) ? biz.types[0] : biz.types
  const province = Array.isArray(biz.provinces) ? biz.provinces[0] : biz.provinces
  const city = Array.isArray(biz.cities) ? biz.cities[0] : biz.cities
  const district = Array.isArray(biz.districts) ? biz.districts[0] : biz.districts
  const address = [province?.name, city?.name, district?.name, biz.detail_address].filter(Boolean).join(' ')

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>{biz.name}</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href={`/businesses/${biz.id}`} className="admin-btn admin-btn-secondary" target="_blank">前台查看</Link>
          <Link href={`/admin/businesses/${biz.id}/edit`} className="admin-btn admin-btn-warning">编辑</Link>
          <DeleteButton
            url={`/api/admin/businesses/${biz.id}`}
            redirectTo="/admin/businesses"
            confirmMessage={`确认删除「${biz.name}」及其所有评论？此操作不可撤销。`}
          />
          <AdminBackButton />
        </div>
      </div>

      {/* Business detail */}
      <div className="admin-detail-card">
        <h3>店铺信息</h3>
        <div className="admin-detail-row"><span className="admin-detail-label">ID</span><span className="admin-detail-value">{biz.id}</span></div>
        <div className="admin-detail-row"><span className="admin-detail-label">类型</span><span className="admin-detail-value">{type?.name ?? '—'}</span></div>
        <div className="admin-detail-row"><span className="admin-detail-label">描述</span><span className="admin-detail-value">{biz.description ?? '—'}</span></div>
        <div className="admin-detail-row"><span className="admin-detail-label">地址</span><span className="admin-detail-value">{address || '—'}</span></div>
        <div className="admin-detail-row"><span className="admin-detail-label">创建时间</span><span className="admin-detail-value">{new Date(biz.created_at).toLocaleString('zh-CN')}</span></div>
      </div>

      {/* Comments */}
      <div className="admin-detail-card">
        <h3 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>评论列表（{comments?.length ?? 0} 条）</span>
          <Link href={`/admin/businesses/${biz.id}/comments/new`} className="admin-btn admin-btn-sm admin-btn-primary">+ 添加评论</Link>
        </h3>

        {!comments?.length ? (
          <p style={{ color: '#6c757d', textAlign: 'center', padding: 24 }}>暂无评论</p>
        ) : (
          <div className="admin-table-wrap" style={{ boxShadow: 'none' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>用户</th>
                  <th>评分</th>
                  <th>推荐</th>
                  <th>评论内容</th>
                  <th>时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {comments.map(c => {
                  const user = Array.isArray(c.users) ? c.users[0] : c.users
                  return (
                    <tr key={c.id}>
                      <td>{user?.name ?? '匿名'}</td>
                      <td><GradeBadge grade={c.grade} /></td>
                      <td>
                        {c.recommend
                          ? <span className="admin-recommend-yes">👍 推荐</span>
                          : <span className="admin-recommend-no">👎 不推荐</span>}
                      </td>
                      <td style={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.detail?.substring(0, 50) ?? '—'}
                      </td>
                      <td className="text-muted">{new Date(c.created_at).toLocaleDateString('zh-CN')}</td>
                      <td>
                        <div className="actions">
                          <Link href={`/admin/comments/${c.id}/edit`} className="admin-btn admin-btn-sm admin-btn-warning">编辑</Link>
                          <DeleteButton
                            url={`/api/admin/comments/${c.id}`}
                            redirectTo={`/admin/businesses/${biz.id}`}
                            confirmMessage="确认删除此评论？"
                          />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
