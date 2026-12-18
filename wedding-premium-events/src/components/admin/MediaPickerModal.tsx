'use client'

import React, { useEffect, useState } from 'react'
import { Upload, X, Search, Check } from 'lucide-react'
import { clientApiFetch, resolveMediaUrl, type MediaAsset } from '@/lib/api'

interface MediaPickerModalProps {
  open: boolean
  onClose: () => void
  onSelect: (asset: { url: string; alt: string; caption: string; mediaId?: string }) => void
}

export default function MediaPickerModal({
  open,
  onClose,
  onSelect,
}: MediaPickerModalProps) {
  const [items, setItems] = useState<MediaAsset[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [uploading, setUploading] = useState(false)
  const [altText, setAltText] = useState('')
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')

  const loadMedia = async (query = '') => {
    setLoading(true)
    setError('')
    try {
      const qs = query ? `?q=${encodeURIComponent(query)}` : ''
      const res = await clientApiFetch<{ items: MediaAsset[] }>(`/admin/media${qs}`)
      setItems(res.data.items || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load media library')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      loadMedia()
    }
  }, [open])

  if (!open) return null

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('altText', altText || file.name.replace(/\.[^.]+$/, ''))
      formData.append('caption', caption)
      const res = await clientApiFetch<{ media: MediaAsset }>('/admin/media/upload', {
        method: 'POST',
        body: formData,
      })
      const created = res.data.media
      setItems((prev) => [created, ...prev])
      onSelect({
        url: created.url,
        alt: created.altText || '',
        caption: created.caption || '',
        mediaId: created._id,
      })
      setAltText('')
      setCaption('')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#4a0e0e]">Select or Upload Image</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 border-b border-slate-200 bg-[#fdf8f1] space-y-3">
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="ALT text for uploaded image (SEO)"
              className="rounded-xl border border-[#b8933f]/30 bg-white px-3 py-2 text-sm outline-none"
            />
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Optional caption"
              className="rounded-xl border border-[#b8933f]/30 bg-white px-3 py-2 text-sm outline-none"
            />
            <label className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white bg-[#9b1c1c] hover:bg-[#7f1d1d] transition">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload New Image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                onChange={handleUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
          {error && <p className="text-xs text-red-700 font-medium">{error}</p>}
        </div>

        <div className="px-6 py-3 border-b border-slate-200 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              loadMedia(e.target.value)
            }}
            placeholder="Search library by filename or ALT text..."
            className="w-full text-sm outline-none"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <p className="text-sm text-center text-slate-500 py-10">Loading media...</p>
          ) : items.length === 0 ? (
            <p className="text-sm text-center text-slate-500 py-10">
              No uploaded images yet. Upload one above!
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {items.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => {
                    onSelect({
                      url: item.url,
                      alt: item.altText || item.originalName,
                      caption: item.caption || '',
                      mediaId: item._id,
                    })
                    onClose()
                  }}
                  className="group relative rounded-xl overflow-hidden border border-slate-200 hover:border-[#9b1c1c] text-left bg-slate-50 transition"
                >
                  <img
                    src={resolveMediaUrl(item.url)}
                    alt={item.altText || item.originalName}
                    className="w-full h-32 object-cover"
                  />
                  <div className="p-2">
                    <p className="text-xs font-medium text-slate-800 truncate">
                      {item.originalName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      ALT: {item.altText || 'None'}
                    </p>
                  </div>
                  <span className="absolute top-2 right-2 h-6 w-6 rounded-full bg-[#9b1c1c] text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
