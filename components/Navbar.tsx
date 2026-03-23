'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface UserInfo {
  name: string
  isAdmin: boolean
}

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const isHome = pathname === '/'
  const navMenuRef = useRef<HTMLDivElement>(null)
  const [user, setUser] = useState<UserInfo | null>(null)
 
  useEffect(() => {
    const supabase = createClient()

    const loadUser = async (email: string | undefined) => {
      if (!email) { setUser(null); return }
      const { data } = await supabase
        .from('users')
        .select('name, admin')
        .eq('email', email)
        .single()
      if (data) setUser({ name: data.name || email.split('@')[0], isAdmin: data.admin })
      else setUser({ name: email.split('@')[0], isAdmin: false })
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      loadUser(session?.user.email)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      loadUser(session?.user.email)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    setUser(null)
    router.push('/')
    router.refresh()
  }

  // Sliding pill highlight effect
  useEffect(() => {
    const navMenu = navMenuRef.current
    if (!navMenu) return

    const navLinks = navMenu.querySelectorAll<HTMLAnchorElement>('.nav-link')

    const handleMouseEnter = function (this: HTMLAnchorElement) {
      const rect = this.getBoundingClientRect()
      const menuRect = navMenu.getBoundingClientRect()
      const relativeLeft = rect.left - menuRect.left

      if (isHome) {
        navMenu.style.setProperty('--slider-left', relativeLeft + 'px')
        navMenu.style.setProperty('--slider-width', rect.width + 'px')
        navMenu.style.setProperty('--slider-bg', 'rgba(255,255,255,0.2)')
      } else {
        navMenu.style.setProperty('--slider-left-other', relativeLeft + 'px')
        navMenu.style.setProperty('--slider-width-other', rect.width + 'px')
        navMenu.style.setProperty('--slider-bg-other', '#344E41')
      }
    }

    const handleMenuMouseLeave = () => {
      navMenu.style.setProperty(isHome ? '--slider-opacity' : '--slider-opacity-other', '0')
    }
    const handleMenuMouseEnter = () => {
      navMenu.style.setProperty(isHome ? '--slider-opacity' : '--slider-opacity-other', '1')
    }

    navLinks.forEach(l => l.addEventListener('mouseenter', handleMouseEnter))
    navMenu.addEventListener('mouseleave', handleMenuMouseLeave)
    navMenu.addEventListener('mouseenter', handleMenuMouseEnter)

    return () => {
      navLinks.forEach(l => l.removeEventListener('mouseenter', handleMouseEnter))
      navMenu.removeEventListener('mouseleave', handleMenuMouseLeave)
      navMenu.removeEventListener('mouseenter', handleMenuMouseEnter)
    }
  }, [isHome, user])

  return (
    <nav className={`navbar${isHome ? ' navbar-home' : ' navbar-other'}`}>
      <div className="nav-container">
        <div className="nav-brand">
          <Link href="/" className="nav-logo">
            <Image src="/volunteer_voice_logo.svg" alt="Logo" width={32} height={32} className="nav-logo-img" />
            <span className="nav-logo-text">Volunteer Voices</span>
          </Link>
        </div>

        <div className="nav-menu" ref={navMenuRef}>
          <Link href="/" className="nav-link">主页</Link>
          <Link href="/businesses" className="nav-link">店铺列表</Link>
          <Link href="/feedback" className="nav-link">联系我们</Link>

          {user ? (
            <>
              {user.isAdmin && (
                <Link href="/admin" className="nav-link admin-link">管理后台</Link>
              )}
              <span className="nav-user-name">👤 {user.name}</span>
              <button onClick={handleLogout} className="nav-logout-btn">退出</button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">登录</Link>
              <Link href="/register" className="nav-btn-register">注册</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
