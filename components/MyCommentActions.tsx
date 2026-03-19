'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  commentId: number
  businessId: number
  initialGrade: number | null
  initialRecommend: boolean
  initialDetail: string
}

export default function MyCommentActions({
  commentId,
  businessId,
  initialGrade,
  initialRecommend,
  initialDetail,
}: Props) {
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [grade, setGrade] = useState<string>(initialGrade ? String(initialGrade) : '')
  const [recommend, setRecommend] = useState<string>(initialRecommend ? 'true' : 'false')
  const [detail, setDetail] = useState(initialDetail)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleDelete = async () => {
    if (!confirm('确定删除这条评价吗？此操作不可撤销。')) return
    setLoading(true)
    setError('')
    const res = await fetch(`/api/my/comments/${commentId}`, { method: 'DELETE' })
    setLoading(false)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? '删除失败，请重试')
      return
    }
    router.refresh()
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = detail.trim()
    if (trimmed.length < 15) {
      setError('详细评价至少需要 15 个字，请具体说明您的体验')
      return
    }
    setLoading(true)
    setError('')
    const res = await fetch(`/api/my/comments/${commentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grade: grade ? Number(grade) : null,
        recommend: recommend === 'true',
        detail: trimmed,
      }),
    })
    setLoading(false)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? '保存失败，请重试')
      return
    }
    setIsEditing(false)
    router.refresh()
  }

  if (isEditing) {
    return (
      <div className="my-comment-actions-edit">
        <form onSubmit={handleSave}>
          {error && <div className="alert-danger" style={{ marginBottom: 8 }}>{error}</div>}
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <select
              value={grade}
              onChange={e => setGrade(e.target.value)}
              className="form-select"
              style={{ flex: '0 0 140px' }}
            >
              <option value="">评分（可选）</option>
              <option value="5">5分 - 优秀</option>
              <option value="4">4分 - 良好</option>
              <option value="3">3分 - 一般</option>
              <option value="2">2分 - 较差</option>
              <option value="1">1分 - 很差</option>
            </select>
            <select
              value={recommend}
              onChange={e => setRecommend(e.target.value)}
              className="form-select"
              style={{ flex: '0 0 140px' }}
            >
              <option value="true">推荐</option>
              <option value="false">不推荐</option>
            </select>
          </div>
          <textarea
            value={detail}
            onChange={e => setDetail(e.target.value)}
            className="form-textarea"
            rows={6}
            style={{ width: '100%', minHeight: 140 }}
          />
          <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-submit" disabled={loading}>
              {loading ? '保存中…' : '保存修改'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={loading}
              onClick={() => { setIsEditing(false); setError(''); setDetail(initialDetail); setGrade(initialGrade ? String(initialGrade) : ''); setRecommend(initialRecommend ? 'true' : 'false') }}
            >
              取消
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="my-comment-actions">
      {error && <div className="alert-danger" style={{ marginBottom: 6 }}>{error}</div>}
      <button
        type="button"
        className="btn btn-secondary"
        style={{ padding: '4px 10px', fontSize: '0.8rem', marginRight: 6 }}
        onClick={() => setIsEditing(true)}
      >
        编辑我的评价
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        style={{ padding: '4px 10px', fontSize: '0.8rem' }}
        onClick={handleDelete}
        disabled={loading}
      >
        删除
      </button>
    </div>
  )
}

