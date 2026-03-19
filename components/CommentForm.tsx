'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function CommentForm({ businessId }: { businessId: number }) {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null) // null = loading
  const [grade, setGrade] = useState('')
  const [recommend, setRecommend] = useState('')
  const [detail, setDetail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session)
    })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = detail.trim()
    if (!recommend || !trimmed) {
      setError('请填写是否推荐和详细评价')
      return
    }
    if (trimmed.length < 15) {
      setError('详细评价至少需要 15 个字，请具体说明您的体验')
      return
    }
    setLoading(true)
    setError('')

    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ business_id: businessId, grade, recommend, detail }),
    })

    setLoading(false)

    if (res.ok) {
      setSuccess(true)
      setGrade('')
      setRecommend('')
      setDetail('')
      setTimeout(() => {
        setSuccess(false)
        router.refresh()
      }, 1500)
    } else {
      const data = await res.json()
      if (data.needLogin) {
        router.push(`/login?redirect=/businesses/${businessId}`)
      } else {
        setError(data.error ?? '提交失败，请重试')
      }
    }
  }

  // Loading state
  if (isLoggedIn === null) return null

  // Not logged in — show prompt
  if (!isLoggedIn) {
    return (
      <div className="comment-login-prompt">
        <div className="comment-login-icon">💬</div>
        <h3>分享你的真实体验</h3>
        <p>登录后即可提交评价，帮助更多义工做出选择</p>
        <div className="comment-login-actions">
          <Link href={`/login?redirect=/businesses/${businessId}`} className="btn btn-primary">
            立即登录
          </Link>
          <Link href="/register" className="btn btn-outline-green">
            免费注册
          </Link>
        </div>
      </div>
    )
  }

  // Logged in — show form
  return (
    <form onSubmit={handleSubmit} className="comment-form">
      {error && <div className="alert-danger">{error}</div>}
      {success && <div className="alert-success">✅ 评价提交成功，感谢你的分享！</div>}

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">评分</label>
          <select value={grade} onChange={(e) => setGrade(e.target.value)} className="form-select">
            <option value="">请选择评分（可选）</option>
            <option value="5">5分 - 优秀</option>
            <option value="4">4分 - 良好</option>
            <option value="3">3分 - 一般</option>
            <option value="2">2分 - 较差</option>
            <option value="1">1分 - 很差</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">是否推荐 *</label>
          <select value={recommend} onChange={(e) => setRecommend(e.target.value)} className="form-select" required>
            <option value="">请选择</option>
            <option value="true">推荐</option>
            <option value="false">不推荐</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">详细评价 *</label>
        <textarea
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          className="form-textarea"
          rows={6}
          placeholder="请分享您的真实体验（至少15字），包括住宿条件、工作环境、人际关系等方面..."
          required
        />
      </div>

      <div className="form-actions">
        <button type="submit" disabled={loading} className="btn btn-submit">
          {loading ? '提交中...' : '提交评价'}
        </button>
      </div>
    </form>
  )
}
