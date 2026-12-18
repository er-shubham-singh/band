'use client'

import React, { useState } from 'react'
import { X, RotateCcw, Clock, User } from 'lucide-react'
import { clientApiFetch, resolveMediaUrl } from '@/lib/api'
import type { WebsiteImageRecord } from '@/lib/websiteImages'

interface WebsiteImageHistoryModalProps {
  item: WebsiteImageRecord | null
  onClose: () => void
  onRestored: (updated: WebsiteImageRecord, message: string) => void
}

export default function WebsiteImageHistoryModal({
  item,
  onClose,
  onRestored,
}: WebsiteImageHistoryModalProps) {
  const [restoringId, setRestoringId] = useState<string | null>(null)
  const [error, setError] = useState('')

  if (!item) return null

  const history = item.history || []

  const handleRestore = async (versionId: string) => {
    if (
      !window.confirm(
        'Restore this previous image to the live website? The current image will be saved in history.'
      )
    ) {
      return
    }
    setRestoringId(versionId)
    setError('')
    try {
      const res = await clientApiFetch<{ item: WebsiteImageRecord }>(
        `/admin/website-images/${item._id}/restore`,
        {
          method: 'POST',
          body: JSON.stringify({ versionId }),
        }
      )
      await fetch('/api/revalidate-images', {
        method: 'POST',
        credentials: 'include',
      }).catch(() => {})
      onRestored(res.data.item, 'Previous image restored and published to live website!')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restore failed')
    } finally {
      setRestoringId(null)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-[#b8933f]/30"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#b8933f]/20 bg-[#fdf8f1] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#b8933f]">
              Replacement History
            </p>
            <h2
              className="text-lg font-bold text-[#4a0e0e]"
              style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
            >
              {item.imageName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#f5e8c8]/60 text-[#4a0e0e]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          {history.length === 0 ? (
            <div className="text-center py-12 text-sm text-slate-500">
              No previous replacements recorded for this image yet.
            </div>
          ) : (
            history.map((entry) => (
              <div
                key={entry.versionId}
                className="rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-[#fdf8f1]/50"
              >
                <img
                  src={resolveMediaUrl(entry.desktopImageUrl)}
                  alt={entry.altText || entry.imageName || 'Historical version'}
                  className="h-24 w-32 rounded-xl object-cover border border-slate-200 flex-shrink-0 bg-white"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-medium text-[#4a0e0e]">
                      <Clock className="h-3.5 w-3.5 text-[#b8933f]" />
                      {new Date(entry.replacedAt).toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-[#b8933f]" />
                      {entry.replacedByName || 'Admin'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 truncate">
                    <strong>ALT:</strong> {entry.altText || 'None'}
                  </p>
                  {entry.note && (
                    <p className="text-[11px] text-slate-500">{entry.note}</p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={restoringId !== null}
                  onClick={() => handleRestore(entry.versionId)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#9b1c1c] text-white hover:bg-[#7f1d1d] disabled:opacity-50 flex-shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {restoringId === entry.versionId
                    ? 'Restoring...'
                    : 'Restore Previous Image'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
