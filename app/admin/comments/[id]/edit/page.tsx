'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'

/**
 * Admin comment edit page (client).
 *
 * Flow:
 * - Fetches the current comment via `GET /api/admin/comments/:id`.
 * - Submits updates via `PUT /api/admin/comments/:id`.
 *
 * Notes:
 * - We keep the page client-side for a snappy form experience.
 * - Authorization is still enforced server-side (middleware + admin API).
 */
interface Comment {
  id: number
  grade: number | null
  recommend: boolean
  detail: string | null
  created_at: string
  users: { name: string; email: string; admin: boolean } | null
  businesses: { id: number; name: string } | null
}

const GRADE_OPTIONS = [
  { value: '', label: '不评分' },
  { value: '5', label: '5分 — 很好' },
  { value: '4', label: '4分 — 较好' },
  { value: '3', label: '3分 — 一般' },
  { value: '2', label: '2分 — 较差' },
  { value: '1', label: '1分 — 很差' },
]

export default function EditCommentPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()

  const [comment, setComment] = useState<Comment | null>(null)
  const [grade, setGrade] = useState('')
  const [recommend, setRecommend] = useState('true')
  const [detail, setDetail] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchError, setFetchError] = useState('')
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    fetch(`/api/admin/comments/${id}`)
      .then(r => r.json())
      .then((data: Comment) => {
        setComment(data)
        setGrade(data.grade?.toString() ?? '')
        setRecommend(data.recommend ? 'true' : 'false')
        setDetail(data.detail ?? '')
      })
      .catch(() => setFetchError('加载失败'))
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSubmitError('')

    const res = await fetch(`/api/admin/comments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grade: grade ? Number(grade) : null,
        recommend: recommend === 'true',
        detail,
      }),
    })

    setLoading(false)
    if (!res.ok) {
      const data = await res.json()
      setSubmitError(data.error ?? '保存失败')
      return
    }

    router.push(`/admin/comments/${id}`)
    router.refresh()
  }

  if (fetchError) return <div className="admin-container"><div className="admin-alert admin-alert-danger">{fetchError}</div></div>
  if (!comment) return <div className="admin-container" style={{ padding: 40, textAlign: 'center', color: '#6c757d' }}>加载中…</div>

  const user = comment.users
  const biz  = comment.businesses
  const isHistorical = user?.email === 'historical@volunteer-reviews.com'
  const userRole = user?.admin ? '管理员' : isHistorical ? '历史评论者' : '普通用户'

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>编辑评论 #{id}</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href={`/admin/comments/${id}`} className="admin-btn admin-btn-secondary">← 查看详情</Link>
        </div>
      </div>

      {submitError && <div className="admin-alert admin-alert-danger">{submitError}</div>}

      <div className="admin-form-card">
        <h2>编辑内容</h2>
        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label className="admin-form-label">评分</label>
            <select value={grade} onChange={e => setGrade(e.target.value)} className="admin-form-select">
              {GRADE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label required">推荐状态</label>
            <select value={recommend} onChange={e => setRecommend(e.target.value)} className="admin-form-select">
              <option value="true">👍 推荐</option>
              <option value="false">👎 不推荐</option>
            </select>
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label">评论内容</label>
            <textarea
              value={detail}
              onChange={e => setDetail(e.target.value)}
              className="admin-form-textarea"
              rows={8}
            />
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={loading}>
              {loading ? '保存中…' : '保存修改'}
            </button>
            <button type="button" onClick={() => router.back()} className="admin-btn admin-btn-secondary">取消</button>
          </div>
        </form>
      </div>

      {/* Readonly info */}
      <div className="admin-form-card">
        <h2>关联信息（只读）</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div>
            <p style={{ fontSize: 13, color: '#6c757d', marginBottom: 8 }}>用户信息</p>
            <p><strong>{user?.name ?? '匿名'}</strong> — {userRole}</p>
            <p style={{ color: '#6c757d', fontSize: 13 }}>{user?.email}</p>
          </div>
          <div>
            <p style={{ fontSize: 13, color: '#6c757d', marginBottom: 8 }}>店铺信息</p>
            {biz ? (
              <p><Link href={`/admin/businesses/${biz.id}`} style={{ color: '#007bff', textDecoration: 'none' }}>{biz.name}</Link></p>
            ) : <p className="text-muted">—</p>}
            <p style={{ color: '#6c757d', fontSize: 13 }}>创建于 {new Date(comment.created_at).toLocaleString('zh-CN')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
