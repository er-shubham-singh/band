'use client'

import React from 'react'
import { FiList } from 'react-icons/fi'
import type { HeadingItem } from '@/lib/api'

export default function TableOfContents({ headings }: { headings: HeadingItem[] }) {
  if (!headings || headings.length === 0) return null

  return (
    <aside
      className="rounded-2xl p-6 bg-white"
      style={{
        border: '1px solid rgba(184,147,63,0.24)',
        boxShadow: '0 8px 28px rgba(155,28,28,0.05)',
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        <FiList className="h-4 w-4" style={{ color: 'var(--gold)' }} />
        <p
          className="text-xs font-semibold uppercase tracking-[0.2em]"
          style={{ color: 'var(--maroon)' }}
        >
          Table of Contents
        </p>
      </div>
      <nav aria-label="Table of contents">
        <ul className="space-y-2.5 text-sm">
          {headings.map((h, idx) => (
            <li
              key={`${h.id}-${idx}`}
              style={{ paddingLeft: h.level > 2 ? `${(h.level - 2) * 14}px` : '0px' }}
            >
              <a
                href={`#${h.id}`}
                className="block leading-snug transition-colors hover:text-[#9b1c1c]"
                style={{ color: 'var(--text-mid)' }}
              >
                <span className="mr-1.5" style={{ color: 'var(--gold)' }}>
                  ✦
                </span>
                {h.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
