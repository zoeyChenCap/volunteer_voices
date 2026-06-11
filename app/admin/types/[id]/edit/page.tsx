'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'

/**
 * Admin: edit an existing type (client).
 *
 * Flow:
 * - Fetch current type via `GET /api/admin/types/:id`.
 * - Save via `PUT /api/admin/types/:id`.
 */
export default function EditTypePage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/admin/types/${id}`)
      .then(r => r.json())
      .then(data => { setName(data.name ?? ''); setFetching(false) })
      .catch(() => { setError('加载失败'); setFetching(false) })
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch(`/api/admin/types/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })

    setLoading(false)
    if (!res.ok) {
      const data = await res.json()
      setError(data.error ?? '保存失败')
      return
    }

    router.push('/admin/types')
    router.refresh()
  }

  if (fetching) return <div className="admin-container" style={{ padding: 40, textAlign: 'center', color: '#6c757d' }}>加载中…</div>

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>编辑类型</h1>
        <Link href="/admin/types" className="admin-btn admin-btn-secondary">← 返回列表</Link>
      </div>

      {error && <div className="admin-alert admin-alert-danger">{error}</div>}

      <div className="admin-form-card">
        <h2>修改类型名称</h2>
        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label className="admin-form-label required">类型名称</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="admin-form-input"
              required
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
    </div>
  )
}
