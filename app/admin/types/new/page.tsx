'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

/**
 * Admin: create a new business type (client).
 *
 * API:
 * - Calls `POST /api/admin/types`.
 *
 * UX:
 * - Provides a quick-pick list of common type names for convenience.
 */
const EXAMPLE_TYPES = ['餐饮', '住宿', '娱乐', '购物', '服务', '教育', '医疗', '交通', '旅游', '其他']

export default function NewTypePage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/admin/types', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })

    setLoading(false)
    if (!res.ok) {
      const data = await res.json()
      setError(data.error ?? '创建失败')
      return
    }

    router.push('/admin/types')
    router.refresh()
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>新建类型</h1>
        <Link href="/admin/types" className="admin-btn admin-btn-secondary">← 返回列表</Link>
      </div>

      {error && <div className="admin-alert admin-alert-danger">{error}</div>}

      <div className="admin-form-card">
        <h2>类型信息</h2>
        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label className="admin-form-label required">类型名称</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="admin-form-input"
              placeholder="请输入类型名称"
              required
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 13, color: '#6c757d', marginBottom: 8 }}>常用类型参考（点击快速填入）：</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {EXAMPLE_TYPES.map(ex => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => { setName(ex) }}
                  style={{
                    padding: '4px 12px',
                    background: name === ex ? '#28a745' : '#e9ecef',
                    color: name === ex ? 'white' : '#495057',
                    border: 'none',
                    borderRadius: 16,
                    fontSize: 13,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={loading}>
              {loading ? '创建中…' : '创建类型'}
            </button>
            <button type="button" onClick={() => router.back()} className="admin-btn admin-btn-secondary">取消</button>
          </div>
        </form>
      </div>
    </div>
  )
}
