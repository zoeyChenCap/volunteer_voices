import type { Metadata } from 'next'
import { Suspense } from 'react'
import LoginForm from '@/components/LoginForm'

export const metadata: Metadata = { title: '登录' }

/**
 * Login page shell.
 *
 * Notes:
 * - The actual auth logic lives in `LoginForm` (client component).
 * - `Suspense` is used so the form can safely read search params / do client-side init without
 *   blocking the whole page.
 */
export default function LoginPage() {
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>登录后即可提交评价</h1>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
