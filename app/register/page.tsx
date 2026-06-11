'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import PasswordField from '@/components/PasswordField'

/**
 * Register page (client).
 *
 * Flow:
 * - Collects name/email/password and calls `POST /api/auth/register`.
 * - On success, shows a short success state then navigates to `/login`.
 *
 * Notes:
 * - Server-side registration logic lives in `app/api/auth/register/route.ts`.
 * - If you later enable email confirmation, this page is the place to explain “check your inbox”.
 */
export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password !== confirm) {
      setError('两次输入的密码不一致')
      return
    }
    if (password.length < 6) {
      setError('密码至少需要6位')
      return
    }

    setLoading(true)

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error ?? '注册失败，请重试')
      return
    }

    setSuccess(true)
    setTimeout(() => {
      router.push('/login')
    }, 1500)
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>创建账号</h1>
          <p>加入义工之声，分享你的真实体验</p>
        </div>

        {success ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>✅</div>
            <p style={{ color: '#344E41', fontWeight: 600, fontSize: '1.1rem' }}>注册成功！请使用邮箱和密码登录</p>
            <p style={{ color: '#6c757d', fontSize: '0.9rem', marginTop: 8 }}>正在跳转到登录页面…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="login-form">
            {error && <div className="alert-danger">{error}</div>}

            <div className="form-group">
              <label className="form-label">昵称 *</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="login-input"
                placeholder="你的名字或昵称"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">邮箱 *</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="login-input"
                placeholder="请输入邮箱"
                required
              />
            </div>

            <PasswordField
              label="密码 *"
              value={password}
              onChange={setPassword}
              placeholder="至少6位"
              required
              autoComplete="new-password"
            />

            <PasswordField
              label="确认密码 *"
              value={confirm}
              onChange={setConfirm}
              placeholder="再次输入密码"
              required
              autoComplete="new-password"
            />

            <button type="submit" disabled={loading} className="btn-login">
              {loading ? '注册中…' : '创建账号'}
            </button>
          </form>
        )}

        <div className="login-footer">
          已有账号？<Link href="/login" style={{ color: '#344E41', fontWeight: 600 }}>立即登录</Link>
        </div>
      </div>
    </div>
  )
}
