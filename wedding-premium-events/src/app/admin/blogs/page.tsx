'use client'

import React, { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Plus,
  Search,
  Edit,
  Eye,
  Copy,
  Trash2,
  Send,
  EyeOff,
} from 'lucide-react'
import AdminShell from '@/components/admin/AdminShell'
import {
  clientApiFetch,
  type BlogPost,
  type Category,
  type PaginationInfo,
} from '@/lib/api'

export default function AdminBlogsPage() {
  const router = useRouter()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  })
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchBlogs = useCallback(
    async (page = 1) => {
      setLoading(true)
      setError('')
      try {
        const params = new URLSearchParams({ page: String(page), limit: '15' })
        if (statusFilter !== 'all') params.set('status', statusFilter)
        if (categoryFilter) params.set('category', categoryFilter)
        if (search.trim()) params.set('q', search.trim())

        const res = await clientApiFetch<{
          posts: BlogPost[]
          pagination: PaginationInfo
        }>(`/admin/blogs?${params.toString()}`)

        setPosts(res.data.posts || [])
        setPagination(res.data.pagination)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load blogs')
      } finally {
        setLoading(false)
      }
    },
    [statusFilter, categoryFilter, search]
  )

  useEffect(() => {
    clientApiFetch<{ categories: Category[] }>('/admin/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetchBlogs(1)
  }, [fetchBlogs])

  const handleTogglePublish = async (post: BlogPost) => {
    const nextStatus = post.status === 'published' ? 'unpublished' : 'published'
    try {
      await clientApiFetch(`/admin/blogs/${post._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      })
      fetchBlogs(pagination.page)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed')
    }
  }

  const handleDuplicate = async (id: string) => {
    try {
      const res = await clientApiFetch<{ post: BlogPost }>(
        `/admin/blogs/${id}/duplicate`,
        { method: 'POST' }
      )
      router.push(`/admin/blogs/edit/${res.data.post._id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Duplicate failed')
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this blog post permanently?')) return
    try {
      await clientApiFetch(`/admin/blogs/${id}`, { method: 'DELETE' })
      fetchBlogs(pagination.page)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  return (
    <AdminShell
      title="Blog Articles"
      subtitle="Create, edit, preview, schedule, duplicate, and publish SEO articles"
      actions={
        <Link
          href="/admin/blogs/create"
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-[#9b1c1c] hover:bg-[#7f1d1d] transition"
        >
          <Plus className="h-4 w-4" /> Create Blog
        </Link>
      }
    >
      <div className="space-y-5">
        {/* Filters */}
        <div className="rounded-2xl bg-white p-4 border border-[#b8933f]/20 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or slug..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm outline-none focus:border-[#9b1c1c]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
            <option value="scheduled">Scheduled</option>
            <option value="unpublished">Unpublished</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="rounded-2xl bg-white border border-[#b8933f]/20 overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading blog articles...
            </div>
          ) : posts.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-base font-semibold text-[#4a0e0e] mb-2">
                No blog articles found
              </p>
              <Link
                href="/admin/blogs/create"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9b1c1c] hover:underline"
              >
                <Plus className="h-4 w-4" /> Write your first article
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#fdf8f1] border-b border-[#b8933f]/20 text-xs uppercase text-[#5c3a2a]">
                  <tr>
                    <th className="px-5 py-3.5">Article</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">SEO</th>
                    <th className="px-4 py-3.5">Views</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {posts.map((post) => (
                    <tr key={post._id} className="hover:bg-[#fdf8f1]/50">
                      <td className="px-5 py-4 max-w-xs">
                        <Link
                          href={`/admin/blogs/edit/${post._id}`}
                          className="font-semibold text-[#4a0e0e] hover:text-[#9b1c1c] block truncate"
                        >
                          {post.title}
                        </Link>
                        <span className="text-xs text-slate-500 truncate block">
                          /blog/{post.slug}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-700">
                        {post.category?.name || 'Uncategorized'}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase ${
                            post.status === 'published'
                              ? 'bg-emerald-100 text-emerald-800'
                              : post.status === 'scheduled'
                              ? 'bg-amber-100 text-amber-800'
                              : post.status === 'unpublished'
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {post.status}
                        </span>
                        {post.status === 'scheduled' && post.scheduledFor && (
                          <p className="text-[11px] text-slate-500 mt-1">
                            {new Date(post.scheduledFor).toLocaleString()}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs">
                        {post.seo?.noIndex ? (
                          <span className="text-amber-700 font-medium">noindex</span>
                        ) : (
                          <span className="text-emerald-700 font-medium">index</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-600">
                        {post.viewsCount || 0}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/blogs/edit/${post._id}`}
                            title="Edit"
                            className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            href={`/blog/${post.slug}${
                              post.status !== 'published' && post.previewToken
                                ? `?previewToken=${encodeURIComponent(post.previewToken)}`
                                : ''
                            }`}
                            target="_blank"
                            title="Preview"
                            className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(post)}
                            title={
                              post.status === 'published' ? 'Unpublish' : 'Publish'
                            }
                            className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                          >
                            {post.status === 'published' ? (
                              <EyeOff className="h-3.5 w-3.5 text-amber-700" />
                            ) : (
                              <Send className="h-3.5 w-3.5 text-emerald-700" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(post._id)}
                            title="Duplicate"
                            className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(post._id)}
                            title="Delete"
                            className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => fetchBlogs(pagination.page - 1)}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold disabled:opacity-40"
            >
              Prev
            </button>
            <span className="text-xs text-slate-600">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => fetchBlogs(pagination.page + 1)}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </AdminShell>
  )
}
