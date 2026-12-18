'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  FileText,
  CheckCircle2,
  Clock,
  FileEdit,
  FolderTree,
  Tags,
  Image as ImageIcon,
  Plus,
  Eye,
} from 'lucide-react'
import AdminShell from '@/components/admin/AdminShell'
import { clientApiFetch, type BlogPost } from '@/lib/api'

interface DashboardStats {
  counts: {
    totalPosts: number
    publishedPosts: number
    draftPosts: number
    scheduledPosts: number
    unpublishedPosts: number
    totalCategories: number
    totalTags: number
    totalMedia: number
  }
  recentPosts: BlogPost[]
  topPosts: BlogPost[]
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    clientApiFetch<DashboardStats>('/admin/dashboard/stats')
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const cards = stats
    ? [
        {
          label: 'Total Articles',
          value: stats.counts.totalPosts,
          icon: FileText,
          href: '/admin/blogs',
        },
        {
          label: 'Published',
          value: stats.counts.publishedPosts,
          icon: CheckCircle2,
          href: '/admin/blogs?status=published',
        },
        {
          label: 'Drafts',
          value: stats.counts.draftPosts,
          icon: FileEdit,
          href: '/admin/blogs?status=draft',
        },
        {
          label: 'Scheduled',
          value: stats.counts.scheduledPosts,
          icon: Clock,
          href: '/admin/blogs?status=scheduled',
        },
        {
          label: 'Categories',
          value: stats.counts.totalCategories,
          icon: FolderTree,
          href: '/admin/categories',
        },
        {
          label: 'Tags',
          value: stats.counts.totalTags,
          icon: Tags,
          href: '/admin/tags',
        },
        {
          label: 'Media Assets',
          value: stats.counts.totalMedia,
          icon: ImageIcon,
          href: '/admin/media',
        },
      ]
    : []

  return (
    <AdminShell
      title="Blog Dashboard"
      subtitle="Overview of your SEO articles, scheduled posts, and media library"
      actions={
        <Link
          href="/admin/blogs/create"
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-[#9b1c1c] hover:bg-[#7f1d1d] transition"
        >
          <Plus className="h-4 w-4" /> New Blog Post
        </Link>
      }
    >
      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          Loading dashboard metrics...
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon
              return (
                <Link
                  key={card.label}
                  href={card.href}
                  className="rounded-2xl bg-white p-5 border border-[#b8933f]/20 hover:border-[#9b1c1c]/50 transition shadow-sm flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#5c3a2a]">
                      {card.label}
                    </p>
                    <p
                      className="text-3xl font-bold mt-1 text-[#4a0e0e]"
                      style={{
                        fontFamily: 'var(--font-playfair), Playfair Display, serif',
                      }}
                    >
                      {card.value}
                    </p>
                  </div>
                  <div className="h-11 w-11 rounded-xl bg-[#fdf8f1] border border-[#b8933f]/25 flex items-center justify-center text-[#9b1c1c]">
                    <Icon className="h-5 w-5" />
                  </div>
                </Link>
              )
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Recent Articles */}
            <div className="rounded-2xl bg-white p-6 border border-[#b8933f]/20 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2
                  className="text-lg font-bold text-[#4a0e0e]"
                  style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
                >
                  Recent Articles
                </h2>
                <Link
                  href="/admin/blogs"
                  className="text-xs font-semibold text-[#9b1c1c] hover:underline"
                >
                  Manage all →
                </Link>
              </div>

              {stats?.recentPosts?.length ? (
                <ul className="divide-y divide-slate-100">
                  {stats.recentPosts.map((post) => (
                    <li
                      key={post._id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/admin/blogs/edit/${post._id}`}
                          className="text-sm font-semibold text-[#4a0e0e] hover:text-[#9b1c1c] truncate block"
                        >
                          {post.title}
                        </Link>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {post.category?.name || 'Uncategorized'} ·{' '}
                          <span className="uppercase font-medium">{post.status}</span>
                        </p>
                      </div>
                      <Link
                        href={`/admin/blogs/edit/${post._id}`}
                        className="text-xs font-semibold px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 flex-shrink-0"
                      >
                        Edit
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No articles yet. Create your first SEO blog post!
                </p>
              )}
            </div>

            {/* Top Viewed */}
            <div className="rounded-2xl bg-white p-6 border border-[#b8933f]/20 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2
                  className="text-lg font-bold text-[#4a0e0e]"
                  style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
                >
                  Most Read Published Articles
                </h2>
                <Link
                  href="/blog"
                  target="_blank"
                  className="text-xs font-semibold text-[#9b1c1c] hover:underline"
                >
                  Open Blog →
                </Link>
              </div>

              {stats?.topPosts?.length ? (
                <ul className="divide-y divide-slate-100">
                  {stats.topPosts.map((post) => (
                    <li
                      key={post._id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <Link
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        className="text-sm font-medium text-slate-800 hover:text-[#9b1c1c] truncate"
                      >
                        {post.title}
                      </Link>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5c3a2a] flex-shrink-0">
                        <Eye className="h-3.5 w-3.5 text-[#b8933f]" />
                        {post.viewsCount || 0}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500 py-6 text-center">
                  Publish articles to see reader analytics here.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
