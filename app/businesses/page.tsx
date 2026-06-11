import Link from 'next/link'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import BusinessFilters from '@/components/BusinessFilters'
import Pagination from '@/components/Pagination'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '店铺列表' }

/**
 * Businesses list page.
 *
 * Data:
 * - Reads public `types`/`provinces` for filter UI.
 * - Fetches all matching approved businesses (including comment summary) from Supabase, then applies:
 *   - "recommended" filtering
 *   - sorting
 *   - pagination
 *   in JS.
 *
 * Why JS sort/paginate:
 * - Keeps query logic simpler at current scale. If data grows, migrate to SQL-side sorting/pagination.
 */
const PER_PAGE = 15

interface SearchParams {
  search?: string
  type_id?: string
  province_id?: string
  city_id?: string
  recommended?: string
  sort?: string
  page?: string
}

async function getFilterData() {
  const supabase = await createClient()
  const [{ data: types }, { data: provinces }] = await Promise.all([
    supabase.from('types').select('id, name, created_at').order('created_at', { ascending: true }),
    supabase.from('provinces').select('id, name').order('name'),
  ])
  const sortedTypes = (types ?? []).slice().sort((a, b) => {
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  })
  return { types: sortedTypes.map(({ id, name }) => ({ id, name })), provinces: provinces ?? [] }
}

const BUSINESS_SELECT = `
  id, name, created_at, type_id, province_id, city_id,
  types:type_id(name),
  provinces:province_id(name),
  cities:city_id(name),
  comments(id, grade, recommend, created_at)
`


async function getBusinesses(params: SearchParams) {
  const supabase = await createClient()
  const page = Math.max(1, parseInt(params.page ?? '1', 10))

  // Always fetch all matching businesses, then apply recommended filter,
  // sort and paginate in JS. Data volume在当前项目规模下是可接受的。
  let q = supabase.from('businesses').select(BUSINESS_SELECT).eq('status', 'approved')
  if (params.search)      q = q.ilike('name', `%${params.search}%`)
  if (params.type_id)     q = q.eq('type_id', params.type_id)
  if (params.province_id) q = q.eq('province_id', params.province_id)
  if (params.city_id)     q = q.eq('city_id', params.city_id)

  const { data, error } = await q
  if (error) throw error

  let all = (data ?? []) as BusinessRow[]

  // Recommended filter (推荐/不推荐店铺)
  if (params.recommended === 'true') {
    all = all.filter((b) => {
      const yes = b.comments.filter((c) => c.recommend === true).length
      const no  = b.comments.filter((c) => c.recommend === false).length
      return yes > no
    })
  } else if (params.recommended === 'false') {
    all = all.filter((b) => {
      const yes = b.comments.filter((c) => c.recommend === true).length
      const no  = b.comments.filter((c) => c.recommend === false).length
      return no >= yes && b.comments.length > 0
    })
  }

  // 排序
  const sort = params.sort ?? 'created_desc'
  all.sort((a, b) => {
    // 创建时间
    const createdA = new Date(a.created_at).getTime()
    const createdB = new Date(b.created_at).getTime()

    // 最近评论时间（没有评论的视为最早）
    const lastCommentA = a.comments.length
      ? Math.max(...a.comments.map((c) => new Date(c.created_at).getTime()))
      : 0
    const lastCommentB = b.comments.length
      ? Math.max(...b.comments.map((c) => new Date(c.created_at).getTime()))
      : 0

    // 评分
    const gradedA = a.comments.filter((c) => c.grade !== null)
    const gradedB = b.comments.filter((c) => c.grade !== null)
    const avgA = gradedA.length ? gradedA.reduce((sum, c) => sum + (c.grade ?? 0), 0) / gradedA.length : 0
    const avgB = gradedB.length ? gradedB.reduce((sum, c) => sum + (c.grade ?? 0), 0) / gradedB.length : 0

    // 推荐/不推荐人数
    const yesA = a.comments.filter((c) => c.recommend === true).length
    const yesB = b.comments.filter((c) => c.recommend === true).length
    const noA  = a.comments.filter((c) => c.recommend === false).length
    const noB  = b.comments.filter((c) => c.recommend === false).length

    switch (sort) {
      case 'created_asc':
        return createdA - createdB
      case 'last_comment_desc':
        return lastCommentB - lastCommentA
      case 'last_comment_asc':
        return lastCommentA - lastCommentB
      case 'rating_desc':
        return avgB === avgA ? createdB - createdA : avgB - avgA
      case 'rating_asc':
        return avgA === avgB ? createdB - createdA : avgA - avgB
      case 'yes_desc':
        return yesB - yesA
      case 'no_desc':
        return noB - noA
      case 'created_desc':
      default:
        return createdB - createdA
    }
  })

  const total = all.length
  const businesses = all.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return {
    businesses,
    total,
    page,
    totalPages: Math.ceil(total / PER_PAGE),
  }
}

interface BusinessRow {
  id: number
  name: string
  created_at: string
  types: { name: string } | { name: string }[] | null
  provinces: { name: string } | { name: string }[] | null
  cities: { name: string } | { name: string }[] | null
  comments: { id: number; grade: number | null; recommend: boolean; created_at: string }[]
}

export default async function BusinessesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const [{ types, provinces }, { businesses, total, page, totalPages }] = await Promise.all([
    getFilterData(),
    getBusinesses(params),
  ])

  return (
    <div className="homepage-container">
      <Suspense>
        <BusinessFilters types={types} provinces={provinces} />
      </Suspense>

      <div className="businesses-section">
        {businesses.length > 0 ? (
          <>
            <div className="businesses-list">
              <div className="list-header">
                <div className="header-item location">地点（省-市）</div>
                <div className="header-item name">店铺名称</div>
                <div className="header-item type">类型</div>
                <div className="header-item rating">评分</div>
                <div className="header-item recommend">推荐</div>
                <div className="header-item actions">操作</div>
              </div>

              <div className="list-body">
                {businesses.map((b) => {
                  const gradedComments = b.comments.filter((c) => c.grade !== null)
                  const avgGrade = gradedComments.length > 0
                    ? (gradedComments.reduce((sum, c) => sum + (c.grade ?? 0), 0) / gradedComments.length).toFixed(1)
                    : null
                  const yesCount = b.comments.filter((c) => c.recommend === true).length
                  const noCount  = b.comments.filter((c) => c.recommend === false).length
                  const provinceName = (Array.isArray(b.provinces) ? b.provinces[0] : b.provinces)?.name
                  const cityName = (Array.isArray(b.cities) ? b.cities[0] : b.cities)?.name
                  const typeName = (Array.isArray(b.types) ? b.types[0] : b.types)?.name

                  return (
                    <div key={b.id} className="list-row">
                      <div className="list-item location">
                        {provinceName ?? '—'} {cityName ?? '—'}
                      </div>
                      <div className="list-item name">
                        <Link href={`/businesses/${b.id}`} className="business-name-link">
                          {b.name}
                        </Link>
                      </div>
                      <div className="list-item type">
                        <span className="type-badge">{typeName ?? '—'}</span>
                      </div>
                      <div className="list-item rating">
                        {avgGrade ? (
                          <>
                            <span className="rating-score">{avgGrade}分</span>
                            <span className="rating-count">({gradedComments.length})</span>
                          </>
                        ) : (
                          <span className="no-rating">暂无评分</span>
                        )}
                      </div>
                      <div className="list-item recommend">
                        {b.comments.length > 0 ? (
                          <div className="recommend-stats">
                            <span className="recommend-item positive">👍 {yesCount}</span>
                            <span className="recommend-item negative">👎 {noCount}</span>
                          </div>
                        ) : (
                          <span className="no-recommend">-</span>
                        )}
                      </div>
                      <div className="list-item actions">
                        <Link href={`/businesses/${b.id}`} className="btn btn-detail">查看详情</Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <p style={{ color: '#7f8c8d', fontSize: '14px', marginTop: '12px', textAlign: 'right' }}>
              共 {total} 家店铺
            </p>

            <Suspense>
              <Pagination currentPage={page} totalPages={totalPages} />
            </Suspense>
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🈚️</div>
            <h3>暂无匹配的店铺</h3>
            <p>试试调整搜索条件或<Link href="/businesses">浏览所有店铺</Link></p>
          </div>
        )}
      </div>
    </div>
  )
}
