'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'

interface Props {
  currentPage: number
  totalPages: number
}

export default function AdminPagination({ currentPage, totalPages }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  if (totalPages <= 1) return null

  const makeHref = (page: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(page))
    return `${pathname}?${params.toString()}`
  }

  const pages: (number | '…')[] = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 2) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…')
    }
  }

  return (
    <div className="admin-pagination">
      {currentPage > 1 && (
        <Link href={makeHref(currentPage - 1)} className="admin-page-btn">«</Link>
      )}
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="admin-page-btn disabled">…</span>
        ) : (
          <Link
            key={p}
            href={makeHref(p)}
            className={`admin-page-btn${p === currentPage ? ' active' : ''}`}
          >
            {p}
          </Link>
        )
      )}
      {currentPage < totalPages && (
        <Link href={makeHref(currentPage + 1)} className="admin-page-btn">»</Link>
      )}
    </div>
  )
}
