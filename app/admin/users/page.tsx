import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import AdminPagination from '@/components/admin/AdminPagination'
import { Suspense } from 'react'

export const metadata = { title: '用户管理 — 管理后台' }

/**
 * Admin users list.
 *
 * Capabilities:
 * - Filter by admin flag and name, paginate.
 * - Shows basic role breakdown (admin vs regular).
 *
 * Notes:
 * - This table is based on `public.users` (app-domain users), not Supabase Auth user list.
 */
const PAGE_SIZE = 20

interface SearchParams { page?: string; admin?: string; name?: string }

async function UsersTable({ sp }: { sp: SearchParams }) {
  const supabase = await createClient()
  const page = Math.max(1, Number(sp.page ?? 1))
  const from = (page - 1) * PAGE_SIZE

  let query = supabase
    .from('users')
    .select('id, name, email, admin, created_at, comments(id)', { count: 'exact' })
    .order('created_at', { ascending: false })

  if (sp.admin === 'true')  query = query.eq('admin', true)
  if (sp.admin === 'false') query = query.eq('admin', false)
  if (sp.name) query = query.ilike('name', `%${sp.name}%`)

  query = query.range(from, from + PAGE_SIZE - 1)

  const { data: users, count } = await query
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

  const { count: adminCount }   = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('admin', true)
  const { count: regularCount } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('admin', false)

  return (
    <>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <span className="admin-stat-pill">共 {count ?? 0} 人</span>
        <span className="admin-stat-pill">管理员 {adminCount ?? 0}</span>
        <span className="admin-stat-pill">普通用户 {regularCount ?? 0}</span>
      </div>

      {!users?.length ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#6c757d' }}>暂无用户</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: 50 }}>ID</th>
                <th>姓名</th>
                <th>邮箱</th>
                <th style={{ textAlign: 'center' }}>类型</th>
                <th style={{ textAlign: 'center' }}>评论数</th>
                <th>注册时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => {
                const commentCount = Array.isArray(u.comments) ? u.comments.length : 0
                const isHistorical = u.email === 'historical@volunteer-reviews.com'
                return (
                  <tr key={u.id}>
                    <td className="text-muted">{u.id}</td>
                    <td>
                      <Link href={`/admin/users/${u.id}`} style={{ color: '#007bff', textDecoration: 'none', fontWeight: 500 }}>
                        {u.name}
                      </Link>
                      {u.admin && <span className="admin-badge admin-badge-green" style={{ marginLeft: 6 }}>管理员</span>}
                    </td>
                    <td className="text-muted">{u.email}</td>
                    <td style={{ textAlign: 'center' }}>
                      {u.admin
                        ? <span className="admin-badge admin-badge-green">管理员</span>
                        : isHistorical
                          ? <span className="admin-badge admin-badge-gray">历史评论者</span>
                          : <span className="admin-badge admin-badge-blue">普通用户</span>}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ background: '#e9ecef', padding: '2px 8px', borderRadius: 12, fontSize: 12, color: '#6c757d' }}>
                        {commentCount}
                      </span>
                    </td>
                    <td className="text-muted">{new Date(u.created_at).toLocaleDateString('zh-CN')}</td>
                    <td>
                      <Link href={`/admin/users/${u.id}`} className="admin-btn admin-btn-sm admin-btn-info">查看</Link>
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

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>用户管理</h1>
      </div>

      {/* Filter */}
      <div className="admin-filter-section">
        <form method="GET" action="/admin/users">
          <div className="admin-filter-grid admin-filter-grid-3">
            <div className="admin-filter-group">
              <label className="admin-filter-label">用户姓名</label>
              <input type="text" name="name" defaultValue={sp.name} className="admin-filter-input" placeholder="搜索用户名…" />
            </div>
            <div className="admin-filter-group">
              <label className="admin-filter-label">用户类型</label>
              <select name="admin" defaultValue={sp.admin} className="admin-filter-select">
                <option value="">全部用户</option>
                <option value="true">管理员</option>
                <option value="false">普通用户</option>
              </select>
            </div>
            <div className="admin-filter-group" style={{ justifyContent: 'flex-end', paddingTop: 22 }}>
              <div className="admin-filter-actions">
                <button type="submit" className="admin-btn admin-btn-primary">搜索</button>
                <a href="/admin/users" className="admin-btn admin-btn-secondary">重置</a>
              </div>
            </div>
          </div>
        </form>
      </div>

      <Suspense fallback={<div style={{ padding: 40, textAlign: 'center', color: '#6c757d' }}>加载中…</div>}>
        <UsersTable sp={sp} />
      </Suspense>
    </div>
  )
}
