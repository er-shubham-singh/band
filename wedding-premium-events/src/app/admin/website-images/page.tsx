'use client'

import React, { useCallback, useEffect, useState } from 'react'
import {
  Search,
  RefreshCw,
  SlidersHorizontal,
  History,
  Eye,
  Send,
  XCircle,
  LayoutGrid,
  List,
  RotateCcw,
} from 'lucide-react'
import AdminShell from '@/components/admin/AdminShell'
import WebsiteImageModal from '@/components/admin/WebsiteImageModal'
import WebsiteImageHistoryModal from '@/components/admin/WebsiteImageHistoryModal'
import { clientApiFetch, resolveMediaUrl } from '@/lib/api'
import { computeObjectPosition, type WebsiteImageRecord } from '@/lib/websiteImages'

const PAGE_FILTERS = [
  'All Images',
  'Homepage',
  'About Us',
  'Services',
  'Gallery',
  'Testimonials',
  'Contact',
  'Other Pages',
] as const

export default function AdminWebsiteImagesPage() {
  const [items, setItems] = useState<WebsiteImageRecord[]>([])
  const [pageCounts, setPageCounts] = useState<Record<string, number>>({})
  const [pendingCount, setPendingCount] = useState(0)
  const [activePage, setActivePage] = useState<string>('All Images')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  )

  const [selectedItem, setSelectedItem] = useState<WebsiteImageRecord | null>(null)
  const [modalMode, setModalMode] = useState<'replace' | 'settings' | 'preview'>('replace')
  const [historyItem, setHistoryItem] = useState<WebsiteImageRecord | null>(null)

  const fetchImages = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (activePage !== 'All Images') params.set('pageName', activePage)
      if (statusFilter !== 'all') params.set('status', statusFilter)
      if (search.trim()) params.set('q', search.trim())

      const res = await clientApiFetch<{
        items: WebsiteImageRecord[]
        pageCounts: Record<string, number>
        pendingCount: number
      }>(`/admin/website-images?${params.toString()}`)

      setItems(res.data.items || [])
      setPageCounts(res.data.pageCounts || {})
      setPendingCount(res.data.pendingCount || 0)
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load website images',
      })
    } finally {
      setLoading(false)
    }
  }, [activePage, statusFilter, search])

  useEffect(() => {
    fetchImages()
  }, [fetchImages])

  const handleUpdated = (_updated: WebsiteImageRecord, message: string) => {
    setNotice({ type: 'success', text: message })
    fetchImages()
  }

  const handleQuickPublishDraft = async (item: WebsiteImageRecord) => {
    if (!window.confirm(`Publish staged changes for "${item.imageName}" to the live site?`))
      return
    try {
      await clientApiFetch(`/admin/website-images/${item._id}/publish`, {
        method: 'POST',
        body: JSON.stringify({}),
      })
      await fetch('/api/revalidate-images', { method: 'POST', credentials: 'include' }).catch(
        () => {}
      )
      setNotice({ type: 'success', text: `Published "${item.imageName}" to live site.` })
      fetchImages()
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Publish failed',
      })
    }
  }

  const handleQuickCancelDraft = async (item: WebsiteImageRecord) => {
    try {
      await clientApiFetch(`/admin/website-images/${item._id}/cancel`, {
        method: 'POST',
      })
      setNotice({ type: 'success', text: `Discarded staged draft for "${item.imageName}".` })
      fetchImages()
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not discard draft',
      })
    }
  }

  const handleQuickRestoreLatest = async (item: WebsiteImageRecord) => {
    if (!item.history?.length) return
    if (
      !window.confirm(
        `Restore the previous image for "${item.imageName}" onto the live website?`
      )
    )
      return
    try {
      await clientApiFetch(`/admin/website-images/${item._id}/restore`, {
        method: 'POST',
        body: JSON.stringify({ versionId: item.history[0].versionId }),
      })
      await fetch('/api/revalidate-images', { method: 'POST', credentials: 'include' }).catch(
        () => {}
      )
      setNotice({
        type: 'success',
        text: `Restored previous image for "${item.imageName}".`,
      })
      fetchImages()
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Restore failed',
      })
    }
  }

  return (
    <AdminShell
      title="Website Image Management"
      subtitle="Audit, replace, preview, publish, and restore live images across every page of Great Popular Band"
      actions={
        <div className="flex items-center gap-2">
          {pendingCount > 0 && (
            <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300">
              {pendingCount} Pending Draft{pendingCount === 1 ? '' : 's'}
            </span>
          )}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-lg ${
                viewMode === 'grid'
                  ? 'bg-[#9b1c1c] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`p-1.5 rounded-lg ${
                viewMode === 'table'
                  ? 'bg-[#9b1c1c] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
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

        {/* Page Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {PAGE_FILTERS.map((page) => {
            const count = pageCounts[page] ?? 0
            const active = activePage === page
            return (
              <button
                key={page}
                type="button"
                onClick={() => setActivePage(page)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition ${
                  active
                    ? 'bg-[#9b1c1c] text-white border-[#9b1c1c] shadow-sm'
                    : 'bg-white text-[#4a0e0e] border-[#b8933f]/30 hover:bg-[#fdf8f1]'
                }`}
              >
                {page}{' '}
                <span className={active ? 'text-[#f5e8c8]' : 'text-slate-500'}>
                  ({count})
                </span>
              </button>
            )
          })}
        </div>

        {/* Search + Status Filter */}
        <div className="rounded-2xl bg-white p-4 border border-[#b8933f]/20 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by image name, registry key, section, or ALT text..."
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
            <option value="draft_pending">Pending Draft</option>
          </select>
        </div>

        {/* Listing */}
        {loading ? (
          <div className="rounded-2xl bg-white p-12 text-center text-sm text-slate-500">
            Loading website image registry...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center text-sm text-slate-500">
            No website images match the current filter.
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const hasDraft = Boolean(item.draft)
              const historyCount = item.history?.length || 0
              return (
                <div
                  key={item._id}
                  className="rounded-2xl bg-white border border-[#b8933f]/25 overflow-hidden shadow-sm flex flex-col"
                >
                  <div className="relative h-48 bg-slate-100 overflow-hidden">
                    <img
                      src={resolveMediaUrl(item.desktopImageUrl)}
                      alt={item.altText || item.imageName}
                      className="w-full h-full"
                      loading="lazy"
                      style={{
                        objectFit: item.objectFit || 'cover',
                        objectPosition: computeObjectPosition(item),
                      }}
                    />
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#1a0a0a]/80 text-[#f5e8c8]">
                        {item.pageName}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          hasDraft
                            ? 'bg-amber-400 text-amber-950'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {hasDraft ? 'Pending Draft' : 'Published'}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col space-y-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#4a0e0e] line-clamp-1">
                        {item.imageName}
                      </h3>
                      <p className="text-[11px] text-[#b8933f] font-semibold">
                        {item.sectionName} · {item.imageType}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono truncate">
                        {item.imageKey}
                      </p>
                    </div>

                    <div className="text-xs text-slate-600 space-y-0.5">
                      <p className="truncate">
                        <strong>ALT:</strong> {item.altText || 'Not set'}
                      </p>
                      <p>
                        <strong>Format:</strong> {item.format || 'IMAGE'}
                        {item.width && item.height
                          ? ` · ${item.width}×${item.height}px`
                          : ''}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Updated:{' '}
                        {item.updatedAt
                          ? new Date(item.updatedAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'Recently'}
                      </p>
                    </div>

                    <div className="pt-3 mt-auto border-t border-slate-100 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedItem(item)
                          setModalMode('replace')
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-white bg-[#9b1c1c] hover:bg-[#7f1d1d]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Replace Image
                      </button>

                      <button
                        type="button"
                        title="Edit Settings & Focal Point"
                        onClick={() => {
                          setSelectedItem(item)
                          setModalMode('settings')
                        }}
                        className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        title="Preview Website Section"
                        onClick={() => {
                          setSelectedItem(item)
                          setModalMode('preview')
                        }}
                        className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        title={`Replacement History (${historyCount})`}
                        onClick={() => setHistoryItem(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <History className="h-3.5 w-3.5" />
                        {historyCount > 0 ? historyCount : ''}
                      </button>
                    </div>

                    {hasDraft && (
                      <div className="pt-1.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQuickPublishDraft(item)}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-700 text-white py-1.5 text-[11px] font-semibold hover:bg-emerald-800"
                        >
                          <Send className="h-3 w-3" /> Publish Draft
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickCancelDraft(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <XCircle className="h-3 w-3" /> Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-[#b8933f]/25 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#fdf8f1] border-b border-[#b8933f]/20 text-xs uppercase text-[#5c3a2a]">
                  <tr>
                    <th className="px-4 py-3">Preview</th>
                    <th className="px-4 py-3">Image Name / Key</th>
                    <th className="px-4 py-3">Page &amp; Section</th>
                    <th className="px-4 py-3">Type / Format</th>
                    <th className="px-4 py-3">ALT Text</th>
                    <th className="px-4 py-3">Updated</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => {
                    const hasDraft = Boolean(item.draft)
                    return (
                      <tr key={item._id} className="hover:bg-[#fdf8f1]/40">
                        <td className="px-4 py-3">
                          <img
                            src={resolveMediaUrl(item.desktopImageUrl)}
                            alt={item.altText || item.imageName}
                            className="h-12 w-16 rounded-lg object-cover border border-slate-200"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#4a0e0e]">{item.imageName}</p>
                          <p className="text-[11px] font-mono text-slate-500">
                            {item.imageKey}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <p className="font-semibold">{item.pageName}</p>
                          <p className="text-slate-500">{item.sectionName}</p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <p>{item.imageType}</p>
                          <p className="text-slate-500">
                            {item.format || 'IMAGE'}
                            {item.width && item.height
                              ? ` · ${item.width}×${item.height}`
                              : ''}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs max-w-[180px] truncate">
                          {item.altText || 'Not set'}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {item.updatedAt
                            ? new Date(item.updatedAt).toLocaleDateString('en-IN')
                            : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              hasDraft
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {hasDraft ? 'Pending Draft' : 'Published'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedItem(item)
                                setModalMode('replace')
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-[#9b1c1c] text-white text-xs font-semibold hover:bg-[#7f1d1d]"
                            >
                              Replace
                            </button>
                            <button
                              type="button"
                              onClick={() => setHistoryItem(item)}
                              title="History & Restore"
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                            >
                              <History className="h-3.5 w-3.5" />
                            </button>
                            {(item.history?.length || 0) > 0 && (
                              <button
                                type="button"
                                onClick={() => handleQuickRestoreLatest(item)}
                                title="Restore previous image"
                                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <WebsiteImageModal
        item={selectedItem}
        initialMode={modalMode}
        onClose={() => setSelectedItem(null)}
        onUpdated={handleUpdated}
      />

      <WebsiteImageHistoryModal
        item={historyItem}
        onClose={() => setHistoryItem(null)}
        onRestored={handleUpdated}
      />
    </AdminShell>
  )
}
