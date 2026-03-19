'use client'

import { usePathname, useRouter } from 'next/navigation'

export default function BackButton({
  label = '返回店铺列表',
  fallbackHref = '/businesses',
}: {
  label?: string
  fallbackHref?: string
}) {
  const router = useRouter()
  const pathname = usePathname()

  const handleClick = () => {
    if (typeof window === 'undefined') return

    // Always try back() first to preserve list filters/pagination.
    // If this tab was opened directly or back() is a no-op, fall back.
    const from = pathname
    router.back()
    window.setTimeout(() => {
      // If we are still on the same pathname, back() didn't navigate.
      if (window.location.pathname === from) {
        router.push(fallbackHref)
      }
    }, 120)
  }

  return (
    <button type="button" onClick={handleClick} className="btn btn-back">
      ← {label}
    </button>
  )
}
