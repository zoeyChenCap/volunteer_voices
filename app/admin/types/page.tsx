import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import DeleteButton from '@/components/admin/DeleteButton'
import AdminPagination from '@/components/admin/AdminPagination'
import { Suspense } from 'react'

export const metadata = { title: '类型管理 — 管理后台' }

/**
 * Admin types management.
 *
 * Capabilities:
 * - List types with counts of associated businesses.
 * - Create/edit types.
 * - Delete only when no businesses reference the type (enforced in UI).
 */
const PAGE_SIZE = 20

async function TypesTable({ page }: { page: number }) {
  const supabase = await createClient()
  const from = (page - 1) * PAGE_SIZE

  const { data: types, count } = await supabase
    .from('types')
    .select('id, name, created_at, businesses(id)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, from + PAGE_SIZE - 1)

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

  return (
    <>
      {!types?.length ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#6c757d' }}>
          <p>暂无类型</p>
          <Link href="/admin/types/new" className="admin-btn admin-btn-primary">新建类型</Link>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: 50 }}>ID</th>
                <th>类型名称</th>
                <th style={{ textAlign: 'center' }}>店铺数量</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {types.map(t => {
                const bizCount = Array.isArray(t.businesses) ? t.businesses.length : 0
                return (
                  <tr key={t.id}>
                    <td className="text-muted">{t.id}</td>
                    <td style={{ fontWeight: 500 }}>{t.name}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ background: '#e9ecef', padding: '2px 8px', borderRadius: 12, fontSize: 12, color: '#6c757d' }}>
                        {bizCount}
                      </span>
                    </td>
                    <td className="text-muted">{new Date(t.created_at).toLocaleDateString('zh-CN')}</td>
                    <td>
                      <div className="actions">
                        <Link href={`/admin/types/${t.id}/edit`} className="admin-btn admin-btn-sm admin-btn-warning">编辑</Link>
                        {bizCount > 0 ? (
                          <span
                            className="admin-btn admin-btn-sm admin-btn-danger"
                            style={{ opacity: 0.5, cursor: 'not-allowed' }}
                            title={`该类型下有 ${bizCount} 家店铺，无法删除`}
                          >
                            删除
                          </span>
                        ) : (
                          <DeleteButton
                            url={`/api/admin/types/${t.id}`}
                            redirectTo="/admin/types"
                            confirmMessage={`确认删除类型「${t.name}」？`}
                          />
                        )}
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

export default async function AdminTypesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const sp = await searchParams
  const page = Math.max(1, Number(sp.page ?? 1))

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>类型管理</h1>
        <Link href="/admin/types/new" className="admin-btn admin-btn-primary">+ 新建类型</Link>
      </div>
      <Suspense fallback={<div style={{ padding: 40, textAlign: 'center', color: '#6c757d' }}>加载中…</div>}>
        <TypesTable page={page} />
      </Suspense>
    </div>
  )
}
