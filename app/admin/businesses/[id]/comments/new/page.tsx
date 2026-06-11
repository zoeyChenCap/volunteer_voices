'use client'

import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'

/**
 * Admin: add a comment to a business (client).
 *
 * Use cases:
 * - Seed historical comments
 * - Moderation / admin-submitted notes
 *
 * API:
 * - Submits to `POST /api/admin/businesses/:id/comments`.
 */
const GRADE_OPTIONS = [
  { value: '', label: '不评分' },
  { value: '5', label: '5分 — 优秀' },
  { value: '4', label: '4分 — 较好' },
  { value: '3', label: '3分 — 一般' },
  { value: '2', label: '2分 — 较差' },
  { value: '1', label: '1分 — 很差' },
]

export default function NewCommentForBusiness() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [grade, setGrade] = useState('')
  const [recommend, setRecommend] = useState<string>('true')
  const [detail, setDetail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch(`/api/admin/businesses/${id}/comments`, {
      method: 'POST',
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
      setError(data.error ?? '提交失败')
      return
    }

    router.push(`/admin/businesses/${id}`)
    router.refresh()
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>为店铺添加评论</h1>
        <Link href={`/admin/businesses/${id}`} className="admin-btn admin-btn-secondary">← 返回店铺</Link>
      </div>

      <div className="admin-form-card">
        {error && <div className="admin-alert admin-alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label className="admin-form-label">评分</label>
            <select value={grade} onChange={e => setGrade(e.target.value)} className="admin-form-select">
              {GRADE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label required">推荐</label>
            <select value={recommend} onChange={e => setRecommend(e.target.value)} className="admin-form-select" required>
              <option value="true">👍 推荐</option>
              <option value="false">👎 不推荐</option>
            </select>
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label required">评论内容</label>
            <textarea
              value={detail}
              onChange={e => setDetail(e.target.value)}
              className="admin-form-textarea"
              rows={6}
              placeholder="请输入评论内容（建议至少50字）"
              required
            />
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={loading}>
              {loading ? '提交中…' : '提交评论'}
            </button>
            <button type="button" onClick={() => router.back()} className="admin-btn admin-btn-secondary">取消</button>
          </div>
        </form>
      </div>
    </div>
  )
}
