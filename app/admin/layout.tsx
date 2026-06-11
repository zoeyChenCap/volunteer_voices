'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

/**
 * Admin layout (client).
 *
 * Responsibilities:
 * - Renders the admin top navigation (dashboard/businesses/comments/types/users).
 * - Provides a client-side logout button for admins.
 *
 * Security model:
 * - Route access is primarily enforced by `middleware.ts` on `/admin/*`.
 * - This layout is UI-only and should not be relied on for authorization.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const navItems = [
    { href: '/admin', label: '仪表盘' },
    { href: '/admin/businesses', label: '店铺管理' },
    { href: '/admin/comments', label: '评论管理' },
    { href: '/admin/types', label: '类型管理' },
    { href: '/admin/users', label: '用户管理' },
  ]

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  return (
    <div className="admin-page">
      <div className="admin-topbar">
        <Link href="/admin" className="admin-topbar-brand">
          🛡️ 管理后台
        </Link>
        <nav className="admin-topbar-nav">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-topbar-link${isActive(item.href) ? ' active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/" className="admin-topbar-btn admin-topbar-btn-blue" style={{ textDecoration: 'none' }}>
            主页
          </Link>
          <button onClick={handleLogout} className="admin-topbar-btn">
            登出
          </button>
        </nav>
      </div>
      <div>{children}</div>
    </div>
  )
}
