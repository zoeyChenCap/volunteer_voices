import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Suspense } from 'react'
import AdminPagination from '@/components/admin/AdminPagination'
import DeleteButton from '@/components/admin/DeleteButton'

export const metadata = { title: '评论管理 — 管理后台' }

/**
 * Admin comments list.
 *
 * Capabilities:
 * - Filter by business / recommend flag / grade.
 * - View/edit/delete a comment.
 *
 * Notes:
 * - This page also shows global recommend stats (👍 vs 👎) as a quick health check.
 */
const PAGE_SIZE = 20

interface SearchParams {
  page?: string
  recommend?: string
  grade?: string
  business_id?: string
}

function GradeBadge({ grade }: { grade: number | null }) {
  if (!grade) return <span className="admin-grade-badge admin-grade-none">—</span>
  const cls = `admin-grade-badge admin-grade-${grade}`
  return <span className={cls}>{grade}分</span>
}

async function CommentsTable({ searchParams }: { searchParams: SearchParams }) {
  const supabase = await createClient()
  const page = Math.max(1, Number(searchParams.page ?? 1))
  const from = (page - 1) * PAGE_SIZE

  let query = supabase
    .from('comments')
    .select('*, users:user_id(name), businesses:business_id(id, name)', { count: 'exact' })
    .order('created_at', { ascending: false })

  if (searchParams.recommend === 'true') query = query.eq('recommend', true)
  if (searchParams.recommend === 'false') query = query.eq('recommend', false)
  if (searchParams.grade) query = query.eq('grade', searchParams.grade)
  if (searchParams.business_id) query = query.eq('business_id', searchParams.business_id)

  query = query.range(from, from + PAGE_SIZE - 1)

  const { data: comments, count } = await query
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

  // Stats
  const { count: yesCount } = await supabase.from('comments').select('*', { count: 'exact', head: true }).eq('recommend', true)
  const { count: noCount }  = await supabase.from('comments').select('*', { count: 'exact', head: true }).eq('recommend', false)

  return (
    <>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <span className="admin-stat-pill">共 {count ?? 0} 条</span>
        <span className="admin-stat-pill">👍 推荐 {yesCount ?? 0}</span>
        <span className="admin-stat-pill">👎 不推荐 {noCount ?? 0}</span>
      </div>

      {!comments?.length ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#6c757d' }}>暂无评论数据</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: 50 }}>ID</th>
                <th>用户</th>
                <th>店铺</th>
                <th>评分</th>
                <th>推荐</th>
                <th>评论摘要</th>
                <th>时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {comments.map(c => {
                const user = Array.isArray(c.users) ? c.users[0] : c.users
                const biz  = Array.isArray(c.businesses) ? c.businesses[0] : c.businesses
                return (
                  <tr key={c.id}>
                    <td className="text-muted">{c.id}</td>
                    <td>{user?.name ?? '匿名'}</td>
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
                    <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#6c757d', fontSize: 13 }}>
                      {c.detail?.substring(0, 40) ?? '—'}
                    </td>
                    <td className="text-muted" style={{ fontSize: 13 }}>{new Date(c.created_at).toLocaleDateString('zh-CN')}</td>
                    <td>
                      <div className="actions">
                        <Link href={`/admin/comments/${c.id}`} className="admin-btn admin-btn-sm admin-btn-info">查看</Link>
                        <Link href={`/admin/comments/${c.id}/edit`} className="admin-btn admin-btn-sm admin-btn-warning">编辑</Link>
                        <DeleteButton
                          url={`/api/admin/comments/${c.id}`}
                          redirectTo="/admin/comments"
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

      <AdminPagination currentPage={page} totalPages={totalPages} />
    </>
  )
}

export default async function AdminCommentsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams
  const supabase = await createClient()
  const { data: businesses } = await supabase.from('businesses').select('id, name').order('name')

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>评论管理</h1>
      </div>

      {/* Filter */}
      <div className="admin-filter-section">
        <form method="GET" action="/admin/comments">
          <div className="admin-filter-grid admin-filter-grid-4">
            <div className="admin-filter-group">
              <label className="admin-filter-label">店铺筛选</label>
              <select name="business_id" defaultValue={sp.business_id} className="admin-filter-select">
                <option value="">全部店铺</option>
                {businesses?.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="admin-filter-group">
              <label className="admin-filter-label">推荐状态</label>
              <select name="recommend" defaultValue={sp.recommend} className="admin-filter-select">
                <option value="">全部</option>
                <option value="true">👍 推荐</option>
                <option value="false">👎 不推荐</option>
              </select>
            </div>
            <div className="admin-filter-group">
              <label className="admin-filter-label">评分</label>
              <select name="grade" defaultValue={sp.grade} className="admin-filter-select">
                <option value="">全部评分</option>
                {[1,2,3,4,5].map(g => <option key={g} value={g}>{g}分</option>)}
                <option value="0">未评分</option>
              </select>
            </div>
            <div className="admin-filter-group" style={{ justifyContent: 'flex-end', paddingTop: 22 }}>
              <div className="admin-filter-actions">
                <button type="submit" className="admin-btn admin-btn-primary">筛选</button>
                <a href="/admin/comments" className="admin-btn admin-btn-secondary">重置</a>
              </div>
            </div>
          </div>
        </form>
      </div>

      <Suspense fallback={<div style={{ padding: 40, textAlign: 'center', color: '#6c757d' }}>加载中…</div>}>
        <CommentsTable searchParams={sp} />
      </Suspense>
    </div>
  )
}
