'use client'

import React, { useEffect, useState } from 'react'
import { Edit, Plus, Trash2 } from 'lucide-react'
import AdminShell from '@/components/admin/AdminShell'
import { clientApiFetch, type Category } from '@/lib/api'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [seoTitle, setSeoTitle] = useState('')
  const [seoDescription, setSeoDescription] = useState('')
  const [sortOrder, setSortOrder] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const loadCategories = async () => {
    setLoading(true)
    try {
      const res = await clientApiFetch<{ categories: Category[] }>('/admin/categories')
      setCategories(res.data.categories || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setSlug('')
    setDescription('')
    setSeoTitle('')
    setSeoDescription('')
    setSortOrder(0)
  }

  const startEdit = (cat: Category) => {
    setEditingId(cat._id)
    setName(cat.name)
    setSlug(cat.slug)
    setDescription(cat.description || '')
    setSeoTitle(cat.seoTitle || '')
    setSeoDescription(cat.seoDescription || '')
    setSortOrder(cat.sortOrder || 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || undefined,
        description: description.trim(),
        seoTitle: seoTitle.trim(),
        seoDescription: seoDescription.trim(),
        sortOrder: Number(sortOrder) || 0,
      }

      if (editingId) {
        await clientApiFetch(`/admin/categories/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      } else {
        await clientApiFetch('/admin/categories', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
      }
      resetForm()
      await loadCategories()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this category? Articles in it will become uncategorized.'))
      return
    try {
      await clientApiFetch(`/admin/categories/${id}`, { method: 'DELETE' })
      await loadCategories()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete category')
    }
  }

  return (
    <AdminShell
      title="Categories"
      subtitle="Organize wedding blog guides into SEO-friendly category archives"
    >
      <div className="grid gap-6 lg:grid-cols-[380px_1fr] items-start">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white p-6 border border-[#b8933f]/25 space-y-4 shadow-sm"
        >
          <h2 className="text-base font-bold text-[#4a0e0e]">
            {editingId ? 'Edit Category' : 'Add New Category'}
          </h2>
          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
              {error}
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
              Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Royal Baraat Guides"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
              Slug (optional)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="royal-baraat-guides"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
              SEO Meta Title
            </label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
              SEO Meta Description
            </label>
            <textarea
              rows={2}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
              Sort Order
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-[#9b1c1c] hover:bg-[#7f1d1d]"
            >
              <Plus className="h-4 w-4" />
              {editingId ? 'Update Category' : 'Create Category'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="rounded-2xl bg-white border border-[#b8933f]/25 overflow-hidden shadow-sm">
          {loading ? (
            <p className="p-8 text-center text-sm text-slate-500">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">No categories yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#fdf8f1] border-b border-[#b8933f]/20 text-xs uppercase text-[#5c3a2a]">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Posts</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((cat) => (
                  <tr key={cat._id}>
                    <td className="px-5 py-3.5 font-semibold text-[#4a0e0e]">
                      {cat.name}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      /blog/category/{cat.slug}
                    </td>
                    <td className="px-4 py-3.5 text-xs">{cat.postCount || 0}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat._id)}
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
          )}
        </div>
      </div>
    </AdminShell>
  )
}
