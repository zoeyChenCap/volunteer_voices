import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import DeleteButton from '@/components/admin/DeleteButton'

export const metadata = { title: '评论详情 — 管理后台' }

/**
 * Admin comment detail page.
 *
 * Data:
 * - Loads one comment with joined user and business context for review/auditing.
 *
 * Actions:
 * - Navigate to edit page.
 * - Delete comment via admin API.
 */
function GradeDisplay({ grade }: { grade: number | null }) {
  if (!grade) return <span className="admin-grade-badge admin-grade-none">未评分</span>
  const filled = '★'.repeat(grade)
  const empty  = '☆'.repeat(5 - grade)
  const labels: Record<number, string> = { 1: '很差', 2: '较差', 3: '一般', 4: '较好', 5: '很好' }
  return (
    <span className={`admin-grade-badge admin-grade-${grade}`}>
      {filled}{empty} ({grade}/5) {labels[grade]}
    </span>
  )
}

export default async function AdminCommentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: comment, error } = await supabase
    .from('comments')
    .select('*, users:user_id(id, name, email, admin), businesses:business_id(id, name, types:type_id(name), provinces:province_id(name), cities:city_id(name))')
    .eq('id', id)
    .single()

  if (error || !comment) notFound()

  const user = Array.isArray(comment.users) ? comment.users[0] : comment.users
  const biz  = Array.isArray(comment.businesses) ? comment.businesses[0] : comment.businesses
  const bizType = biz ? (Array.isArray(biz.types) ? biz.types[0] : biz.types) : null
  const bizProvince = biz ? (Array.isArray(biz.provinces) ? biz.provinces[0] : biz.provinces) : null
  const bizCity = biz ? (Array.isArray(biz.cities) ? biz.cities[0] : biz.cities) : null

  const isHistorical = user?.email === 'historical@volunteer-reviews.com'
  const userBadgeClass = user?.admin ? 'admin-badge admin-badge-green' : isHistorical ? 'admin-badge admin-badge-gray' : 'admin-badge admin-badge-blue'
  const userRole = user?.admin ? '管理员' : isHistorical ? '历史评论者' : '普通用户'

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>评论详情</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href={`/admin/comments/${id}/edit`} className="admin-btn admin-btn-warning">编辑</Link>
          <DeleteButton url={`/api/admin/comments/${id}`} redirectTo="/admin/comments" confirmMessage="确认删除此评论？" />
          <Link href="/admin/comments" className="admin-btn admin-btn-secondary">← 返回</Link>
        </div>
      </div>

      <div className="admin-detail-card">
        <h3>评论信息</h3>
        <div className="admin-detail-row"><span className="admin-detail-label">ID</span><span className="admin-detail-value">{comment.id}</span></div>
        <div className="admin-detail-row"><span className="admin-detail-label">评分</span><span className="admin-detail-value"><GradeDisplay grade={comment.grade} /></span></div>
        <div className="admin-detail-row">
          <span className="admin-detail-label">推荐状态</span>
          <span className="admin-detail-value">
            {comment.recommend
              ? <span className="admin-recommend-yes">👍 推荐</span>
              : <span className="admin-recommend-no">👎 不推荐</span>}
          </span>
        </div>
        <div className="admin-detail-row"><span className="admin-detail-label">创建时间</span><span className="admin-detail-value">{new Date(comment.created_at).toLocaleString('zh-CN')}</span></div>
      </div>

      <div className="admin-detail-card">
        <h3>评论内容</h3>
        <div style={{ background: '#f0f7ff', borderLeft: '4px solid #007bff', padding: '16px', borderRadius: '0 8px 8px 0', fontSize: 14, lineHeight: 1.7, color: '#2c3e50', whiteSpace: 'pre-wrap' }}>
          {comment.detail ?? '（无内容）'}
        </div>
      </div>

      <div className="admin-detail-card">
        <h3>关联信息</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div>
            <h4 style={{ color: '#6c757d', fontSize: 13, marginBottom: 8 }}>用户信息</h4>
            {user ? (
              <>
                <div className="admin-detail-row">
                  <span className="admin-detail-label">姓名</span>
                  <span className="admin-detail-value">
                    <Link href={`/admin/users/${user.id}`} style={{ color: '#007bff', textDecoration: 'none' }}>{user.name}</Link>
                    {' '}<span className={userBadgeClass}>{userRole}</span>
                  </span>
                </div>
                <div className="admin-detail-row"><span className="admin-detail-label">邮箱</span><span className="admin-detail-value">{user.email}</span></div>
              </>
            ) : <p className="text-muted">用户已删除</p>}
          </div>
          <div>
            <h4 style={{ color: '#6c757d', fontSize: 13, marginBottom: 8 }}>店铺信息</h4>
            {biz ? (
              <>
                <div className="admin-detail-row">
                  <span className="admin-detail-label">名称</span>
                  <span className="admin-detail-value">
                    <Link href={`/admin/businesses/${biz.id}`} style={{ color: '#007bff', textDecoration: 'none' }}>{biz.name}</Link>
                  </span>
                </div>
                <div className="admin-detail-row"><span className="admin-detail-label">类型</span><span className="admin-detail-value">{bizType?.name ?? '—'}</span></div>
                <div className="admin-detail-row"><span className="admin-detail-label">地区</span><span className="admin-detail-value">{[bizProvince?.name, bizCity?.name].filter(Boolean).join(' ') || '—'}</span></div>
              </>
            ) : <p className="text-muted">店铺已删除</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
