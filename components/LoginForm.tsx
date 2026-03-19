'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect') ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    setLoading(false)
    if (authError) {
      setError('邮箱或密码错误')
    } else {
      router.push(redirectTo)
      router.refresh()
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="login-form">
        {error && <div className="alert-danger">{error}</div>}

        <div className="form-group">
          <label className="form-label">邮箱</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="login-input"
            placeholder="请输入邮箱"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">密码</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
            placeholder="请输入密码"
            required
          />
        </div>

        <button type="submit" disabled={loading} className="btn-login">
          {loading ? '登录中...' : '登录'}
        </button>
      </form>

      <div className="login-footer">
        还没有账号？<Link href="/register" style={{ color: '#344E41', fontWeight: 600 }}>立即注册</Link>
      </div>
    </>
  )
}
