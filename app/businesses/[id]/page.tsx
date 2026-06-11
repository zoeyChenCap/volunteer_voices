import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import CommentForm from '@/components/CommentForm'
import BackButton from '@/components/BackButton'
import MyCommentActions from '@/components/MyCommentActions'
import type { Metadata } from 'next'

/**
 * Business detail page.
 *
 * Data:
 * - Loads the approved business record (name/type/location/description).
 * - Loads all comments for this business (newest first) with reviewer display name.
 *
 * Auth / personalization:
 * - Reads the current session to determine whether to show "my comment" actions on each comment.
 * - Mapping is: Supabase Auth user (email) → `public.users.id` → `comments.user_id`.
 *
 * Notes:
 * - `MyCommentActions` is responsible for calling edit/delete APIs.
 * - `CommentForm` handles new comment submission (and should enforce the same constraints as the API).
 */
interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('businesses').select('name').eq('id', id).single()
  return { title: data?.name ?? '店铺详情' }
}

export default async function BusinessDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { session } } = await supabase.auth.getSession()

  const { data: business } = await supabase
    .from('businesses')
    .select(`
      id, name, description, detail_address,
      types(name),
      provinces(name),
      cities(name),
      districts(name)
    `)
    .eq('id', id)
    .eq('status', 'approved')
    .single()

  if (!business) notFound()

  const [{ data: comments }, currentUser] = await Promise.all([
    supabase
      .from('comments')
      .select('id, user_id, grade, recommend, detail, created_at, users(name)')
      .eq('business_id', id)
      .order('created_at', { ascending: false }),
    session?.user.email
      ? supabase
          .from('users')
          .select('id')
          .eq('email', session.user.email)
          .single()
      : Promise.resolve({ data: null } as { data: { id: number } | null }),
  ])

  const allComments = comments ?? []
  const gradedComments = allComments.filter((c) => c.grade !== null)
  const avgGrade = gradedComments.length > 0
    ? (gradedComments.reduce((sum, c) => sum + (c.grade ?? 0), 0) / gradedComments.length).toFixed(1)
    : null
  const recommendPct = allComments.length > 0
    ? Math.round((allComments.filter((c) => c.recommend).length / allComments.length) * 100)
    : null

  const b = business as typeof business & {
    // Supabase nested selects can come back as either an object or a single-item array.
    types: { name: string } | { name: string }[]
    provinces: { name: string } | { name: string }[]
    cities: { name: string } | { name: string }[]
    districts: { name: string } | { name: string }[]
  }

  const typeRow = Array.isArray(b.types) ? b.types[0] : b.types
  const provinceRow = Array.isArray(b.provinces) ? b.provinces[0] : b.provinces
  const cityRow = Array.isArray(b.cities) ? b.cities[0] : b.cities
  const districtRow = Array.isArray(b.districts) ? b.districts[0] : b.districts

  const detailAddress = typeof b.detail_address === 'string' ? b.detail_address.trim() : ''
  const locationParts = [provinceRow?.name, cityRow?.name, districtRow?.name].filter(Boolean)
  const fullAddress = [locationParts.join(' '), detailAddress].filter(Boolean).join(' ')
  const currentUserId = (currentUser && 'id' in currentUser ? (currentUser as any).id : (currentUser as any)?.data?.id) ?? null

  function gradeClass(grade: number | null) {
    if (!grade) return 'grade-none'
    return `grade-${grade}`
  }

  function formatDate(iso: string) {
    const d = new Date(iso)
    return `${d.getFullYear()}年${String(d.getMonth() + 1).padStart(2, '0')}月${String(d.getDate()).padStart(2, '0')}日`
  }

  return (
    <div className="business-detail-container">
      <div className="back-button">
        <BackButton />
      </div>

      {/* Business Hero */}
      <div className="business-hero">
        <div className="business-main-info">
          <h1>{b.name}</h1>
          <div className="business-meta">
            <span className="business-type-badge">{typeRow?.name ?? '未分类'}</span>
            <div className="business-location">
              <span className="location-icon">📍</span>
              {fullAddress}
            </div>
          </div>
          {b.description && (
            <div className="business-description">{b.description}</div>
          )}
        </div>

        <div className="business-stats-card">
          <h3>评价统计</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-number">{allComments.length}</div>
              <div className="stat-label">总评价</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">{avgGrade ?? '-'}</div>
              <div className="stat-label">平均评分</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">{recommendPct !== null ? `${recommendPct}%` : '-'}</div>
              <div className="stat-label">推荐率</div>
            </div>
          </div>
        </div>
      </div>

      {/* Comments */}
      <div className="comments-section">
        <div className="section-header">
          <h2>志愿者评价 ({allComments.length})</h2>
        </div>

        {allComments.length > 0 ? (
          <div className="comments-list">
            {allComments.map((comment) => {
              const user = (Array.isArray(comment.users) ? comment.users[0] : comment.users) as { name: string } | null
              const isMine = currentUserId && comment.user_id === currentUserId
              return (
                <div key={comment.id} className="comment-card">
                  <div className="comment-header">
                    <div className="reviewer-info">
                      <div className="reviewer-name">{user?.name ?? '匿名'}</div>
                      <div className="review-date">{formatDate(comment.created_at)}</div>
                    </div>
                    <div className="review-badges">
                      {comment.grade !== null ? (
                        <span className={`grade-badge ${gradeClass(comment.grade)}`}>
                          {comment.grade}分
                        </span>
                      ) : (
                        <span className="grade-badge grade-none">未评分</span>
                      )}
                      <span className={`recommend-badge ${comment.recommend ? 'recommend-yes' : 'recommend-no'}`}>
                        {comment.recommend ? '👍 推荐' : '👎 不推荐'}
                      </span>
                    </div>
                  </div>
                  <div className="comment-content" style={{ whiteSpace: 'pre-wrap' }}>
                    {comment.detail}
                  </div>
                  {isMine && (
                    <MyCommentActions
                      commentId={comment.id}
                      businessId={Number(id)}
                      initialGrade={comment.grade}
                      initialRecommend={comment.recommend}
                      initialDetail={comment.detail}
                    />
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="empty-comments">
            <div className="empty-icon">💬</div>
            <h3>暂无评价</h3>
            <p>成为第一个分享体验的志愿者！</p>
          </div>
        )}
      </div>

      {/* Comment Form */}
      <div className="add-comment-section">
        <div className="section-header">
          <h2>分享您的体验</h2>
          <p>您的真实评价将帮助其他志愿者做出更好的选择</p>
        </div>
        <CommentForm businessId={Number(id)} />
      </div>
    </div>
  )
}
