import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Suspense } from 'react'
import AdminPagination from '@/components/admin/AdminPagination'
import DeleteButton from '@/components/admin/DeleteButton'
import ApproveButton from '@/components/admin/ApproveButton'

export const metadata = { title: '店铺管理 — 管理后台' }

/**
 * Admin businesses list.
 *
 * Capabilities:
 * - Search/filter by name/type/status, sort by created_at, paginate.
 * - Approve pending businesses and manage existing ones (view/edit/delete).
 *
 * Notes:
 * - Pending approval uses `ApproveButton` (calls admin API).
 * - Delete cascades app-wise (UI warns: "店铺及其所有评论").
 */
const PAGE_SIZE = 20

interface SearchParams {
  page?: string
  name?: string
  type_id?: string
  sort?: string
  status?: string
}

async function BusinessesTable({ searchParams }: { searchParams: SearchParams }) {
  const supabase = await createClient()
  const page = Math.max(1, Number(searchParams.page ?? 1))
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let query = supabase
    .from('businesses')
    .select('id, name, description, created_at, status, types:type_id(name), provinces:province_id(name), cities:city_id(name), comments(id)', { count: 'exact' })

  if (searchParams.name) query = query.ilike('name', `%${searchParams.name}%`)
  if (searchParams.type_id) query = query.eq('type_id', searchParams.type_id)
  if (searchParams.status) query = query.eq('status', searchParams.status)

  const sort = searchParams.sort ?? 'created_desc'
  if (sort === 'created_asc') query = query.order('created_at', { ascending: true })
  else query = query.order('created_at', { ascending: false })

  query = query.range(from, to)

  const { data: businesses, count, error } = await query

  if (error) return <div className="admin-alert admin-alert-danger">查询失败: {error.message}</div>

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

  return (
    <>
      <div style={{ marginBottom: 12, color: '#6c757d', fontSize: 14 }}>
        共 {count ?? 0} 家店铺
        {searchParams.status === 'pending' && (
          <span style={{ marginLeft: 8, background: '#fff3cd', color: '#856404', padding: '2px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>
            待审核
          </span>
        )}
      </div>

      {!businesses?.length ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#6c757d' }}>
          <p style={{ fontSize: 18 }}>暂无店铺数据</p>
          <Link href="/admin/businesses/new" className="admin-btn admin-btn-primary">创建第一个店铺</Link>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: 50 }}>ID</th>
                <th>店铺名称</th>
                <th>类型</th>
                <th>地区</th>
                <th style={{ textAlign: 'center' }}>评论数</th>
                <th>状态</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {businesses.map(biz => {
                const type = Array.isArray(biz.types) ? biz.types[0] : biz.types
                const province = Array.isArray(biz.provinces) ? biz.provinces[0] : biz.provinces
                const city = Array.isArray(biz.cities) ? biz.cities[0] : biz.cities
                const commentCount = Array.isArray(biz.comments) ? biz.comments.length : 0
                const address = [province?.name, city?.name].filter(Boolean).join(' ')

                return (
                  <tr key={biz.id}>
                    <td className="text-muted">{biz.id}</td>
                    <td>
                      <Link href={`/admin/businesses/${biz.id}`} style={{ color: '#007bff', textDecoration: 'none', fontWeight: 500 }}>
                        {biz.name.length > 22 ? biz.name.slice(0, 22) + '…' : biz.name}
                      </Link>
                    </td>
                    <td>{type?.name ?? <span className="text-muted">—</span>}</td>
                    <td>{address || <span className="text-muted">—</span>}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ background: '#e9ecef', padding: '2px 8px', borderRadius: 12, fontSize: 12, color: '#6c757d' }}>
                        {commentCount}
                      </span>
                    </td>
                    <td>
                      {(biz as { status?: string }).status === 'pending' ? (
                        <span style={{ background: '#fff3cd', color: '#856404', padding: '2px 8px', borderRadius: 10, fontSize: 12, fontWeight: 600 }}>待审核</span>
                      ) : (
                        <span style={{ background: '#d1e7dd', color: '#0a3622', padding: '2px 8px', borderRadius: 10, fontSize: 12, fontWeight: 600 }}>已发布</span>
                      )}
                    </td>
                    <td className="text-muted">{new Date(biz.created_at).toLocaleDateString('zh-CN')}</td>
                    <td>
                      {(biz as { status?: string }).status === 'pending' ? (
                        <ApproveButton businessId={biz.id} businessName={biz.name} />
                      ) : (
                        <div className="actions">
                          <Link href={`/admin/businesses/${biz.id}`} className="admin-btn admin-btn-sm admin-btn-info">查看</Link>
                          <Link href={`/admin/businesses/${biz.id}/edit`} className="admin-btn admin-btn-sm admin-btn-warning">编辑</Link>
                          <DeleteButton
                            url={`/api/admin/businesses/${biz.id}`}
                            redirectTo="/admin/businesses"
                            confirmMessage={`确认删除「${biz.name}」及其所有评论？此操作不可撤销。`}
                          />
                        </div>
                      )}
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

export default async function AdminBusinessesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams
  const supabase = await createClient()
  const { data: types } = await supabase.from('types').select('id, name, created_at').order('created_at', { ascending: true })
  const sortedTypes = (types ?? []).slice().sort((a, b) => {
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  })

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>店铺管理</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link
            href="/admin/businesses?status=pending"
            className="admin-btn admin-btn-warning"
          >
            待审核
          </Link>
          <Link href="/admin/businesses/new" className="admin-btn admin-btn-primary">+ 新建店铺</Link>
        </div>
      </div>

      {/* Filter */}
      <div className="admin-filter-section">
        <form method="GET" action="/admin/businesses">
          <div className="admin-filter-grid admin-filter-grid-5">
            <div className="admin-filter-group">
              <label className="admin-filter-label">店铺名称</label>
              <input
                type="text"
                name="name"
                defaultValue={sp.name}
                className="admin-filter-input"
                placeholder="搜索店铺名称…"
              />
            </div>
            <div className="admin-filter-group">
              <label className="admin-filter-label">业务类型</label>
              <select name="type_id" defaultValue={sp.type_id} className="admin-filter-select">
                <option value="">全部类型</option>
                {sortedTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="admin-filter-group">
              <label className="admin-filter-label">状态</label>
              <select name="status" defaultValue={sp.status ?? ''} className="admin-filter-select">
                <option value="">全部</option>
                <option value="approved">已发布</option>
                <option value="pending">待审核</option>
              </select>
            </div>
            <div className="admin-filter-group">
              <label className="admin-filter-label">排序</label>
              <select name="sort" defaultValue={sp.sort ?? 'created_desc'} className="admin-filter-select">
                <option value="created_desc">创建时间（新→旧）</option>
                <option value="created_asc">创建时间（旧→新）</option>
              </select>
            </div>
            <div className="admin-filter-group" style={{ justifyContent: 'flex-end', paddingTop: 22 }}>
              <div className="admin-filter-actions">
                <button type="submit" className="admin-btn admin-btn-primary">搜索</button>
                <a href="/admin/businesses" className="admin-btn admin-btn-secondary">重置</a>
              </div>
            </div>
          </div>
        </form>
      </div>

      <Suspense fallback={<div style={{ padding: 40, textAlign: 'center', color: '#6c757d' }}>加载中…</div>}>
        <BusinessesTable searchParams={sp} />
      </Suspense>
    </div>
  )
}
