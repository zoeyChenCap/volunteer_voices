'use client'

import { usePathname, useRouter } from 'next/navigation'

export default function AdminBackButton({
  label = '← 返回',
  fallbackHref = '/admin/businesses',
}: {
  label?: string
  fallbackHref?: string
}) {
  const router = useRouter()
  const pathname = usePathname()

  const handleClick = () => {
    if (typeof window === 'undefined') return

    const from = pathname
    router.back()
    window.setTimeout(() => {
      if (window.location.pathname === from) {
        router.push(fallbackHref)
      }
    }, 120)
  }

  return (
    <button type="button" onClick={handleClick} className="admin-btn admin-btn-secondary">
      {label}
    </button>
  )
}

