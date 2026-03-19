'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

interface Props {
  currentPage: number
  totalPages: number
}

export default function Pagination({ currentPage, totalPages }: Props) {
  const searchParams = useSearchParams()

  if (totalPages <= 1) return null

  function buildHref(page: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(page))
    return `/businesses?${params.toString()}`
  }

  const pages: (number | '...')[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (currentPage > 3) pages.push('...')
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i)
    }
    if (currentPage < totalPages - 2) pages.push('...')
    pages.push(totalPages)
  }

  return (
    <div className="pagination-section">
      <div className="pagination">
        {currentPage > 1 ? (
          <Link href={buildHref(currentPage - 1)} className="pagination-btn nav">‹</Link>
        ) : (
          <span className="pagination-btn disabled">‹</span>
        )}

        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`ellipsis-${i}`} className="pagination-btn disabled">…</span>
          ) : (
            <Link
              key={p}
              href={buildHref(p)}
              className={`pagination-btn${p === currentPage ? ' active' : ''}`}
            >
              {p}
            </Link>
          )
        )}

        {currentPage < totalPages ? (
          <Link href={buildHref(currentPage + 1)} className="pagination-btn nav">›</Link>
        ) : (
          <span className="pagination-btn disabled">›</span>
        )}
      </div>
    </div>
  )
}
