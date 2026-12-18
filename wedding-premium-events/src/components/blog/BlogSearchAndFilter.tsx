'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FiSearch, FiX } from 'react-icons/fi'
import type { Category } from '@/lib/api'

interface BlogSearchAndFilterProps {
  categories: Category[]
  activeCategorySlug?: string
  initialQuery?: string
  basePath?: string
}

export default function BlogSearchAndFilter({
  categories,
  activeCategorySlug = 'all',
  initialQuery = '',
  basePath = '/blog',
}: BlogSearchAndFilterProps) {
  const [query, setQuery] = useState(initialQuery)
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) {
      params.set('q', query.trim())
    }
    const qs = params.toString()
    router.push(qs ? `${basePath}?${qs}` : basePath)
  }

  const handleClear = () => {
    setQuery('')
    router.push(basePath)
  }

  return (
    <div className="mb-12 space-y-6">
      {/* Search bar */}
      <form
        onSubmit={handleSubmit}
        className="max-w-xl mx-auto flex items-center gap-2 rounded-full p-1.5 bg-white shadow-sm"
        style={{ border: '1px solid rgba(184,147,63,0.3)' }}
      >
        <div className="flex items-center gap-2 flex-1 pl-4">
          <FiSearch className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--gold)' }} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Baraat tips, Dhol, DJ on Wheels, baggi..."
            aria-label="Search blog articles"
            className="w-full bg-transparent py-2 text-sm outline-none"
            style={{ color: 'var(--text-dark)' }}
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="p-1 text-slate-400 hover:text-slate-700"
            >
              <FiX className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-opacity hover:opacity-90"
          style={{
            background: 'linear-gradient(135deg, #9b1c1c, #7f1d1d)',
          }}
        >
          Search
        </button>
      </form>

      {/* Category pills */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Link
          href="/blog"
          className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all"
          style={
            activeCategorySlug === 'all'
              ? {
                  background: 'linear-gradient(135deg, #9b1c1c, #7f1d1d)',
                  color: '#fff',
                  boxShadow: '0 4px 14px rgba(155,28,28,0.22)',
                }
              : {
                  background: '#fffaf0',
                  color: '#4a0e0e',
                  border: '1px solid rgba(184,147,63,0.28)',
                }
          }
        >
          All Articles
        </Link>

        {categories.map((cat) => {
          const isActive = activeCategorySlug === cat.slug
          return (
            <Link
              key={cat._id}
              href={`/blog/category/${cat.slug}`}
              className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all"
              style={
                isActive
                  ? {
                      background: 'linear-gradient(135deg, #9b1c1c, #7f1d1d)',
                      color: '#fff',
                      boxShadow: '0 4px 14px rgba(155,28,28,0.22)',
                    }
                  : {
                      background: '#fffaf0',
                      color: '#4a0e0e',
                      border: '1px solid rgba(184,147,63,0.28)',
                    }
              }
            >
              {cat.name}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
