import React from 'react'
import Link from 'next/link'

interface PaginationProps {
  currentPage: number
  totalPages: number
  basePath: string
  query?: string
}

export default function Pagination({
  currentPage,
  totalPages,
  basePath,
  query,
}: PaginationProps) {
  if (totalPages <= 1) return null

  const buildHref = (page: number) => {
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (page > 1) params.set('page', String(page))
    const qs = params.toString()
    return qs ? `${basePath}?${qs}` : basePath
  }

  return (
    <nav
      className="mt-14 flex flex-wrap items-center justify-center gap-2.5"
      aria-label="Blog pagination"
    >
      {currentPage > 1 ? (
        <Link
          href={buildHref(currentPage - 1)}
          className="px-4 py-2 rounded-full text-sm font-semibold transition hover:bg-[#fef2f2]"
          style={{
            color: '#4a0e0e',
            border: '1px solid rgba(74,14,14,0.25)',
            background: '#fffaf0',
          }}
        >
          Prev
        </Link>
      ) : (
        <span
          className="px-4 py-2 rounded-full text-sm font-semibold opacity-40 cursor-not-allowed"
          style={{
            color: '#4a0e0e',
            border: '1px solid rgba(74,14,14,0.2)',
            background: '#fffaf0',
          }}
        >
          Prev
        </span>
      )}

      {Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1
        const isActive = page === currentPage
        return (
          <Link
            key={page}
            href={buildHref(page)}
            aria-current={isActive ? 'page' : undefined}
            className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-semibold transition"
            style={{
              color: isActive ? '#fff' : '#4a0e0e',
              border: '1px solid rgba(74,14,14,0.25)',
              background: isActive ? '#9b1c1c' : '#fffaf0',
            }}
          >
            {page}
          </Link>
        )
      })}

      {currentPage < totalPages ? (
        <Link
          href={buildHref(currentPage + 1)}
          className="px-4 py-2 rounded-full text-sm font-semibold transition hover:bg-[#fef2f2]"
          style={{
            color: '#4a0e0e',
            border: '1px solid rgba(74,14,14,0.25)',
            background: '#fffaf0',
          }}
        >
          Next
        </Link>
      ) : (
        <span
          className="px-4 py-2 rounded-full text-sm font-semibold opacity-40 cursor-not-allowed"
          style={{
            color: '#4a0e0e',
            border: '1px solid rgba(74,14,14,0.2)',
            background: '#fffaf0',
          }}
        >
          Next
        </span>
      )}
    </nav>
  )
}
