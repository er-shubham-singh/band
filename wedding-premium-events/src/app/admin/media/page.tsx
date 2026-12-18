'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { Upload, Search, Trash2, Copy, Check, RefreshCw, Save } from 'lucide-react'
import AdminShell from '@/components/admin/AdminShell'
import { clientApiFetch, resolveMediaUrl, type MediaAsset } from '@/lib/api'

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaAsset[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState('')
  const [altInput, setAltInput] = useState('')
  const [captionInput, setCaptionInput] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [editingAsset, setEditingAsset] = useState<MediaAsset | null>(null)
  const [editAlt, setEditAlt] = useState('')
  const [editCaption, setEditCaption] = useState('')
  const [replaceFile, setReplaceFile] = useState<File | null>(null)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  )

  const loadMedia = useCallback(async (query = '') => {
    setLoading(true)
    try {
      const qs = query ? `?q=${encodeURIComponent(query)}` : ''
      const res = await clientApiFetch<{ items: MediaAsset[] }>(`/admin/media${qs}`)
      setItems(res.data.items || [])
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load media',
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMedia()
  }, [loadMedia])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setNotice(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('altText', altInput || file.name.replace(/\.[^.]+$/, ''))
      formData.append('caption', captionInput)
      await clientApiFetch('/admin/media/upload', {
        method: 'POST',
        body: formData,
      })
      setAltInput('')
      setCaptionInput('')
      setNotice({ type: 'success', text: 'Image uploaded to persistent storage.' })
      await loadMedia(search)
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Upload failed',
      })
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingAsset) return
    setNotice(null)
    try {
      const formData = new FormData()
      formData.append('altText', editAlt)
      formData.append('caption', editCaption)
      if (replaceFile) {
        formData.append('file', replaceFile)
      }
      await clientApiFetch(`/admin/media/${editingAsset._id}`, {
        method: 'PUT',
        body: formData,
      })
      setEditingAsset(null)
      setReplaceFile(null)
      setNotice({ type: 'success', text: 'Media asset updated.' })
      await loadMedia(search)
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Update failed',
      })
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this image permanently from storage?')) return
    try {
      await clientApiFetch(`/admin/media/${id}`, { method: 'DELETE' })
      setNotice({ type: 'success', text: 'Media asset deleted.' })
      await loadMedia(search)
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete failed',
      })
    }
  }

  const copyUrl = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url)
      setCopiedId(asset._id)
      setTimeout(() => setCopiedId(null), 1500)
    } catch {
      // ignore
    }
  }

  return (
    <AdminShell
      title="Media Library"
      subtitle="Upload, preview, replace, and manage SEO ALT text for blog images"
    >
      <div className="space-y-6">
        {notice && (
          <div
            className={`rounded-xl px-4 py-3 text-sm font-medium border ${
              notice.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* Upload bar */}
        <div className="rounded-2xl bg-white p-5 border border-[#b8933f]/25 space-y-3 shadow-sm">
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={altInput}
              onChange={(e) => setAltInput(e.target.value)}
              placeholder="ALT text (e.g., Royal Baraat Dhol performance)"
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              value={captionInput}
              onChange={(e) => setCaptionInput(e.target.value)}
              placeholder="Optional caption"
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            <label className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-[#9b1c1c] hover:bg-[#7f1d1d] transition">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload Image (JPEG/PNG/WEBP/AVIF)'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                onChange={handleUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Search */}
        <div className="rounded-2xl bg-white px-4 py-2.5 border border-[#b8933f]/20 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              loadMedia(e.target.value)
            }}
            placeholder="Search images by filename, ALT text, or caption..."
            className="w-full text-sm outline-none"
          />
        </div>

        {/* Edit / Replace Panel */}
        {editingAsset && (
          <form
            onSubmit={handleSaveEdit}
            className="rounded-2xl bg-amber-50/70 p-5 border border-[#b8933f]/40 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#4a0e0e]">
                Edit / Replace: {editingAsset.originalName}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingAsset(null)
                  setReplaceFile(null)
                }}
                className="text-xs font-semibold text-slate-600 hover:underline"
              >
                Cancel
              </button>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={editAlt}
                onChange={(e) => setEditAlt(e.target.value)}
                placeholder="ALT text"
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                value={editCaption}
                onChange={(e) => setEditCaption(e.target.value)}
                placeholder="Caption"
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
              <label className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl border border-[#b8933f] bg-white px-3.5 py-2 text-xs font-semibold text-[#4a0e0e]">
                <RefreshCw className="h-3.5 w-3.5" />
                {replaceFile ? replaceFile.name : 'Replace Image File (Optional)'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  onChange={(e) => setReplaceFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white bg-[#9b1c1c]"
            >
              <Save className="h-3.5 w-3.5" /> Save Changes
            </button>
          </form>
        )}

        {/* Grid */}
        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
            Loading media assets...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
            No media files uploaded yet.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {items.map((asset) => (
              <div
                key={asset._id}
                className="rounded-2xl bg-white border border-[#b8933f]/20 overflow-hidden shadow-sm flex flex-col"
              >
                <img
                  src={resolveMediaUrl(asset.url)}
                  alt={asset.altText || asset.originalName}
                  className="w-full h-44 object-cover bg-slate-100"
                />
                <div className="p-4 flex-1 flex flex-col space-y-2">
                  <p className="text-xs font-semibold text-[#4a0e0e] truncate">
                    {asset.originalName}
                  </p>
                  <p className="text-[11px] text-slate-600 line-clamp-2">
                    <strong>ALT:</strong> {asset.altText || 'Not set'}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-[#b8933f]">
                    {asset.storageProvider} · {Math.round(asset.size / 1024)} KB
                  </p>
                  <div className="pt-2 mt-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyUrl(asset)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-xs font-medium hover:bg-slate-50"
                    >
                      {copiedId === asset._id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === asset._id ? 'Copied' : 'URL'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAsset(asset)
                        setEditAlt(asset.altText || '')
                        setEditCaption(asset.caption || '')
                        setReplaceFile(null)
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(asset._id)}
                      className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  )
}
