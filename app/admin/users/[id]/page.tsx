import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'

/**
 * Admin user detail page.
 *
 * Data:
 * - Loads the user from `public.users` and all comments authored by them.
 * - Computes quick stats (avg grade, recommend vs not recommend).
 *
 * Notes:
 * - This is an internal moderation/audit view; mutations (if added later) should go through admin APIs.
 */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('users').select('name').eq('id', id).single()
  return { title: `${data?.name ?? '用户详情'} — 管理后台` }
}

function GradeBadge({ grade }: { grade: number | null }) {
  if (!grade) return <span className="admin-grade-badge admin-grade-none">—</span>
  return <span className={`admin-grade-badge admin-grade-${grade}`}>{grade}分</span>
}

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !user) notFound()

  const { data: comments } = await supabase
    .from('comments')
    .select('*, businesses:business_id(id, name)')
    .eq('user_id', id)
    .order('created_at', { ascending: false })

  const isHistorical = user.email === 'historical@volunteer-reviews.com'
  const userRole = user.admin ? '管理员' : isHistorical ? '历史评论者' : '普通用户'
  const userBadgeClass = user.admin ? 'admin-badge admin-badge-green' : isHistorical ? 'admin-badge admin-badge-gray' : 'admin-badge admin-badge-blue'

  const graded = (comments ?? []).filter(c => c.grade !== null)
  const avgGrade = graded.length > 0
    ? (graded.reduce((sum, c) => sum + c.grade, 0) / graded.length).toFixed(1)
    : null
  const yesCount = (comments ?? []).filter(c => c.recommend).length
  const noCount  = (comments ?? []).filter(c => !c.recommend).length

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>
          {user.name}
          <span className={userBadgeClass} style={{ marginLeft: 10, fontSize: '0.6em', verticalAlign: 'middle' }}>{userRole}</span>
        </h1>
        <Link href="/admin/users" className="admin-btn admin-btn-secondary">← 返回</Link>
      </div>

      {/* User info */}
      <div className="admin-detail-card">
        <h3>用户信息</h3>
        <div className="admin-detail-row"><span className="admin-detail-label">ID</span><span className="admin-detail-value">{user.id}</span></div>
        <div className="admin-detail-row">
          <span className="admin-detail-label">姓名</span>
          <span className="admin-detail-value">{user.name} <span className={userBadgeClass}>{userRole}</span></span>
        </div>
        <div className="admin-detail-row"><span className="admin-detail-label">邮箱</span><span className="admin-detail-value">{user.email}</span></div>
        <div className="admin-detail-row">
          <span className="admin-detail-label">账户类型</span>
          <span className="admin-detail-value">{user.admin ? '管理员账户' : '普通用户账户'}</span>
        </div>
        <div className="admin-detail-row"><span className="admin-detail-label">注册时间</span><span className="admin-detail-value">{new Date(user.created_at).toLocaleString('zh-CN')}</span></div>
      </div>

      {/* Stats */}
      <div className="admin-detail-card">
        <h3>统计信息</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { label: '总评论数', value: comments?.length ?? 0 },
            { label: '平均评分', value: avgGrade ?? '—' },
            { label: '推荐数',   value: yesCount },
            { label: '不推荐',   value: noCount },
          ].map(s => (
            <div key={s.label} style={{ background: '#f8f9fa', borderRadius: 8, padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#2c3e50' }}>{s.value}</div>
              <div style={{ fontSize: 13, color: '#6c757d', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Comments */}
      <div className="admin-detail-card">
        <h3>用户评论</h3>
        {!comments?.length ? (
          <p style={{ color: '#6c757d', textAlign: 'center', padding: 24 }}>该用户暂无评论</p>
        ) : (
          <div className="admin-table-wrap" style={{ boxShadow: 'none' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>店铺</th>
                  <th>评分</th>
                  <th>推荐</th>
                  <th>摘要</th>
                  <th>时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {comments.map(c => {
                  const biz = Array.isArray(c.businesses) ? c.businesses[0] : c.businesses
                  return (
                    <tr key={c.id}>
                      <td>
                        {biz ? (
                          <Link href={`/admin/businesses/${biz.id}`} style={{ color: '#007bff', textDecoration: 'none' }}>
                            {biz.name.length > 14 ? biz.name.slice(0, 14) + '…' : biz.name}
                          </Link>
                        ) : '—'}
                      </td>
                      <td><GradeBadge grade={c.grade} /></td>
                      <td>
                        {c.recommend
                          ? <span className="admin-recommend-yes">👍</span>
                          : <span className="admin-recommend-no">👎</span>}
                      </td>
                      <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13, color: '#6c757d' }}>
                        {c.detail?.substring(0, 50) ?? '—'}
                      </td>
                      <td className="text-muted" style={{ fontSize: 13 }}>{new Date(c.created_at).toLocaleDateString('zh-CN')}</td>
                      <td>
                        <div className="actions">
                          <Link href={`/admin/comments/${c.id}`} className="admin-btn admin-btn-sm admin-btn-info">查看</Link>
                          <Link href={`/admin/comments/${c.id}/edit`} className="admin-btn admin-btn-sm admin-btn-warning">编辑</Link>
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
