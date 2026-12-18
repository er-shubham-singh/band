'use client'

import React, { useEffect, useState } from 'react'
import {
  X,
  Upload,
  Eye,
  Save,
  Send,
  RotateCcw,
  Check,
  Monitor,
  Smartphone,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react'
import { clientApiFetch, resolveMediaUrl } from '@/lib/api'
import {
  computeObjectPosition,
  type WebsiteImageRecord,
  type WebsiteImageSnapshot,
} from '@/lib/websiteImages'

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp|avif)$/i
const MAX_BYTES = 8 * 1024 * 1024

interface WebsiteImageModalProps {
  item: WebsiteImageRecord | null
  initialMode?: 'replace' | 'settings' | 'preview'
  onClose: () => void
  onUpdated: (updated: WebsiteImageRecord, message: string) => void
}

function readNaturalDimensions(file: File): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new window.Image()
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight }
      URL.revokeObjectURL(objectUrl)
      resolve(dims)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(null)
    }
    img.src = objectUrl
  })
}

function uploadWithProgress(
  file: File,
  altText: string,
  dims: { width: number; height: number } | null,
  onProgress: (pct: number) => void
): Promise<{
  url: string
  format: string
  width: number | null
  height: number | null
}> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/backend/admin/website-images/upload', true)
    xhr.withCredentials = true

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText || '{}')
        if (xhr.status >= 200 && xhr.status < 300 && json.success !== false) {
          resolve(json.data)
        } else {
          reject(new Error(json.message || `Upload failed (${xhr.status})`))
        }
      } catch {
        reject(new Error('Invalid upload response from server'))
      }
    }

    xhr.onerror = () => reject(new Error('Network error during upload'))

    const formData = new FormData()
    formData.append('file', file)
    formData.append('altText', altText)
    if (dims) {
      formData.append('width', String(dims.width))
      formData.append('height', String(dims.height))
    }
    xhr.send(formData)
  })
}

export default function WebsiteImageModal({
  item,
  initialMode = 'replace',
  onClose,
  onUpdated,
}: WebsiteImageModalProps) {
  const [imageName, setImageName] = useState('')
  const [desktopUrl, setDesktopUrl] = useState('')
  const [mobileUrl, setMobileUrl] = useState('')
  const [altText, setAltText] = useState('')
  const [caption, setCaption] = useState('')
  const [width, setWidth] = useState<string>('')
  const [height, setHeight] = useState<string>('')
  const [format, setFormat] = useState('')
  const [objectFit, setObjectFit] =
    useState<NonNullable<WebsiteImageSnapshot['objectFit']>>('cover')
  const [objectPosition, setObjectPosition] = useState('center center')
  const [focalX, setFocalX] = useState(50)
  const [focalY, setFocalY] = useState(50)

  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [showSectionPreview, setShowSectionPreview] = useState(initialMode === 'preview')
  const [confirmPublish, setConfirmPublish] = useState(false)

  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [uploadingTarget, setUploadingTarget] = useState<'desktop' | 'mobile' | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!item) return
    const source = item.draft || item
    setImageName(source.imageName || item.imageName || '')
    setDesktopUrl(source.desktopImageUrl || item.desktopImageUrl || '')
    setMobileUrl(source.mobileImageUrl || '')
    setAltText(source.altText || '')
    setCaption(source.caption || '')
    setWidth(source.width ? String(source.width) : '')
    setHeight(source.height ? String(source.height) : '')
    setFormat(source.format || item.format || '')
    setObjectFit(source.objectFit || 'cover')
    setObjectPosition(source.objectPosition || 'center center')
    setFocalX(source.focalPoint?.x ?? 50)
    setFocalY(source.focalPoint?.y ?? 50)
    setShowSectionPreview(initialMode === 'preview')
    setConfirmPublish(false)
    setError('')
  }, [item, initialMode])

  if (!item) return null

  const handleFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'desktop' | 'mobile'
  ) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!ALLOWED_EXTENSIONS.test(file.name)) {
      setError('Unsupported format. Allowed formats: JPG, JPEG, PNG, WebP, AVIF.')
      return
    }
    if (file.size > MAX_BYTES) {
      setError('Image exceeds the 8MB maximum file size.')
      return
    }

    setError('')
    setUploadingTarget(target)
    setUploadProgress(0)
    try {
      const dims = await readNaturalDimensions(file)
      const uploaded = await uploadWithProgress(file, altText || imageName, dims, (pct) =>
        setUploadProgress(pct)
      )

      if (target === 'desktop') {
        setDesktopUrl(uploaded.url)
        setFormat(uploaded.format)
        if (uploaded.width || dims?.width) setWidth(String(uploaded.width || dims?.width))
        if (uploaded.height || dims?.height)
          setHeight(String(uploaded.height || dims?.height))
      } else {
        setMobileUrl(uploaded.url)
        setPreviewDevice('mobile')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed')
    } finally {
      setUploadingTarget(null)
      setUploadProgress(null)
    }
  }

  const buildPayload = () => ({
    imageName: imageName.trim(),
    desktopImageUrl: desktopUrl.trim(),
    mobileImageUrl: mobileUrl.trim(),
    altText: altText.trim(),
    caption: caption.trim(),
    width: width ? Number(width) : null,
    height: height ? Number(height) : null,
    format: format.trim(),
    objectFit,
    objectPosition,
    focalPoint: { x: focalX, y: focalY },
  })

  const revalidateLiveWebsite = async () => {
    await fetch('/api/revalidate-images', {
      method: 'POST',
      credentials: 'include',
    }).catch(() => {})
  }

  const handleSaveDraft = async () => {
    if (!desktopUrl.trim()) {
      setError('Desktop image URL is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const res = await clientApiFetch<{ item: WebsiteImageRecord }>(
        `/admin/website-images/${item._id}/stage`,
        {
          method: 'PUT',
          body: JSON.stringify(buildPayload()),
        }
      )
      onUpdated(
        res.data.item,
        'Changes saved as Pending Draft. Live website image was not changed yet.'
      )
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save draft')
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async () => {
    if (!desktopUrl.trim()) {
      setError('Desktop image URL is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const res = await clientApiFetch<{ item: WebsiteImageRecord }>(
        `/admin/website-images/${item._id}/publish`,
        {
          method: 'POST',
          body: JSON.stringify(buildPayload()),
        }
      )
      await revalidateLiveWebsite()
      onUpdated(res.data.item, 'Website image published and live site updated!')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Publish failed')
    } finally {
      setSaving(false)
      setConfirmPublish(false)
    }
  }

  const handleCancelDraft = async () => {
    if (!item.draft) {
      onClose()
      return
    }
    setSaving(true)
    setError('')
    try {
      const res = await clientApiFetch<{ item: WebsiteImageRecord }>(
        `/admin/website-images/${item._id}/cancel`,
        { method: 'POST' }
      )
      onUpdated(res.data.item, 'Staged draft discarded.')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancel failed')
    } finally {
      setSaving(false)
    }
  }

  const handleFocalClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100)
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100)
    const clampedX = Math.max(0, Math.min(100, x))
    const clampedY = Math.max(0, Math.min(100, y))
    setFocalX(clampedX)
    setFocalY(clampedY)
    setObjectPosition(`${clampedX}% ${clampedY}%`)
  }

  const activeNewUrl =
    previewDevice === 'mobile' && mobileUrl.trim()
      ? resolveMediaUrl(mobileUrl)
      : resolveMediaUrl(desktopUrl)
  const activeLiveUrl =
    previewDevice === 'mobile' && item.mobileImageUrl
      ? resolveMediaUrl(item.mobileImageUrl)
      : resolveMediaUrl(item.desktopImageUrl)
  const newObjPosition = computeObjectPosition({
    objectPosition,
    focalPoint: { x: focalX, y: focalY },
  })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-[#b8933f]/30"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#b8933f]/20 bg-[#fdf8f1] flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#b8933f]">
              {item.pageName} · {item.sectionName}
            </p>
            <h2
              className="text-lg sm:text-xl font-bold text-[#4a0e0e]"
              style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
            >
              {item.imageName}
            </h2>
            <p className="text-xs text-slate-500">
              Registry Key: <code>{item.imageKey}</code>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full hover:bg-[#f5e8c8]/60 text-[#4a0e0e]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-red-700 font-medium">
              {error}
            </div>
          )}

          {/* Side-by-side Comparison + Preview Device Toggle */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    previewDevice === 'desktop'
                      ? 'bg-[#9b1c1c] text-white border-[#9b1c1c]'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" /> Desktop Preview
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    previewDevice === 'mobile'
                      ? 'bg-[#9b1c1c] text-white border-[#9b1c1c]'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" /> Mobile Preview
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSectionPreview((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#b8933f] bg-[#fefbf2] text-[#4a0e0e] hover:bg-[#f5e8c8]/50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {showSectionPreview ? 'Hide Section Preview' : 'Preview Website Section'}
                </button>
                <a
                  href={item.previewPath || '/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  Open Live Page <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {/* Current Live Image */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-wider text-slate-600">
                    Current Live Image
                  </span>
                  <span className="text-slate-500">
                    {item.format || 'IMAGE'}
                    {item.width && item.height ? ` · ${item.width}×${item.height}` : ''}
                  </span>
                </div>
                <div className="overflow-hidden rounded-xl bg-white border border-slate-200 h-56 flex items-center justify-center">
                  <img
                    src={activeLiveUrl}
                    alt={item.altText || item.imageName}
                    className="w-full h-full"
                    style={{
                      objectFit: item.objectFit || 'cover',
                      objectPosition: computeObjectPosition(item),
                    }}
                  />
                </div>
                <p className="text-xs text-slate-600 truncate">
                  <strong>ALT:</strong> {item.altText || 'Not set'}
                </p>
              </div>

              {/* New / Staged Image with Clickable Focal Point */}
              <div className="rounded-2xl border-2 border-[#b8933f]/50 bg-[#fdf8f1] p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#9b1c1c]">
                    New / Staged Preview (Click image to set focal point)
                  </span>
                  <span className="text-[#5c3a2a]">
                    {format || 'IMAGE'}
                    {width && height ? ` · ${width}×${height}` : ''}
                  </span>
                </div>
                <div
                  onClick={handleFocalClick}
                  title="Click anywhere to set focal point"
                  className="relative overflow-hidden rounded-xl bg-white border border-[#b8933f]/40 h-56 cursor-crosshair"
                >
                  <img
                    src={activeNewUrl}
                    alt={altText || imageName}
                    className="w-full h-full"
                    style={{
                      objectFit,
                      objectPosition: newObjPosition,
                    }}
                  />
                  {/* Focal Point Indicator */}
                  <span
                    className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#9b1c1c]/80 shadow-md pointer-events-none"
                    style={{ left: `${focalX}%`, top: `${focalY}%` }}
                  />
                </div>
                <p className="text-xs text-[#5c3a2a]">
                  <strong>Focal Point:</strong> {focalX}% X, {focalY}% Y ·{' '}
                  <strong>Fit:</strong> {objectFit}
                </p>
              </div>
            </div>
          </div>

          {/* Live Website Section Simulation Preview */}
          {showSectionPreview && (
            <div className="rounded-2xl border border-[#b8933f]/40 bg-[#1a0a0a] p-5 text-white space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#e8c96e]">
                Website Section Preview ({item.pageName} — {item.sectionName})
              </p>
              {item.imageType === 'hero-background' ? (
                <div className="relative h-64 rounded-2xl overflow-hidden">
                  <img
                    src={activeNewUrl}
                    alt={altText || imageName}
                    className="w-full h-full"
                    style={{ objectFit, objectPosition: newObjPosition }}
                  />
                  <div
                    className="absolute inset-0 flex flex-col justify-center px-8"
                    style={{
                      background:
                        'linear-gradient(to right, rgba(20,4,4,0.82) 0%, rgba(20,4,4,0.45) 60%, transparent 100%)',
                    }}
                  >
                    <p
                      className="text-2xl font-bold text-[#d4aa5a]"
                      style={{
                        fontFamily: 'var(--font-playfair), Playfair Display, serif',
                      }}
                    >
                      {item.imageName}
                    </p>
                    <p className="text-xs text-white/80 max-w-md mt-2">
                      Hero background layout preview with live gradient overlay and
                      focal positioning.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-[#fdf8f1] text-[#1a0a0a] rounded-2xl p-4 max-w-md">
                  <div className="overflow-hidden rounded-xl h-48 mb-3">
                    <img
                      src={activeNewUrl}
                      alt={altText || imageName}
                      className="w-full h-full"
                      style={{ objectFit, objectPosition: newObjPosition }}
                    />
                  </div>
                  <p
                    className="font-bold text-base text-[#4a0e0e]"
                    style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
                  >
                    {imageName}
                  </p>
                  {caption && <p className="text-xs text-[#5c3a2a] mt-1">{caption}</p>}
                </div>
              )}
            </div>
          )}

          {/* Upload Buttons + Progress */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#b8933f]/25 p-4 bg-[#fdf8f1] space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4a0e0e]">
                Desktop Image Upload (JPG, JPEG, PNG, WebP, AVIF)
              </p>
              <label className="cursor-pointer inline-flex items-center justify-center gap-2 w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-[#9b1c1c] hover:bg-[#7f1d1d] transition">
                <Upload className="h-4 w-4" />
                {uploadingTarget === 'desktop'
                  ? `Uploading ${uploadProgress ?? 0}%...`
                  : 'Choose New Desktop Image'}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => handleFileSelect(e, 'desktop')}
                  disabled={uploadingTarget !== null}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={desktopUrl}
                onChange={(e) => setDesktopUrl(e.target.value)}
                placeholder="Desktop image URL"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>

            <div className="rounded-2xl border border-[#b8933f]/25 p-4 bg-[#fdf8f1] space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4a0e0e]">
                Optional Mobile Image Variant (&lt; 768px)
              </p>
              <label className="cursor-pointer inline-flex items-center justify-center gap-2 w-full rounded-xl px-4 py-2.5 text-sm font-semibold border border-[#9b1c1c] text-[#9b1c1c] bg-white hover:bg-[#fef2f2] transition">
                <Upload className="h-4 w-4" />
                {uploadingTarget === 'mobile'
                  ? `Uploading ${uploadProgress ?? 0}%...`
                  : 'Upload Mobile Image (Optional)'}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => handleFileSelect(e, 'mobile')}
                  disabled={uploadingTarget !== null}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={mobileUrl}
                onChange={(e) => setMobileUrl(e.target.value)}
                placeholder="Leave blank to reuse desktop image on mobile"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          {uploadProgress !== null && (
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-[#9b1c1c] h-2 transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}

          {/* Metadata & Positioning Settings */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
                Image Name
              </label>
              <input
                type="text"
                value={imageName}
                onChange={(e) => setImageName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
                ALT Text (SEO)
              </label>
              <input
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Descriptive ALT text"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
                Caption (Optional)
              </label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
                Object Fit
              </label>
              <select
                value={objectFit}
                onChange={(e) =>
                  setObjectFit(
                    e.target.value as NonNullable<WebsiteImageSnapshot['objectFit']>
                  )
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="cover">cover (Fill container)</option>
                <option value="contain">contain (Show full image)</option>
                <option value="fill">fill</option>
                <option value="scale-down">scale-down</option>
                <option value="none">none</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
                Object Position
              </label>
              <select
                value={objectPosition}
                onChange={(e) => {
                  const val = e.target.value
                  setObjectPosition(val)
                  if (val === 'center center') {
                    setFocalX(50)
                    setFocalY(50)
                  } else if (val === 'top center') {
                    setFocalX(50)
                    setFocalY(15)
                  } else if (val === 'bottom center') {
                    setFocalX(50)
                    setFocalY(85)
                  } else if (val === 'left center') {
                    setFocalX(15)
                    setFocalY(50)
                  } else if (val === 'right center') {
                    setFocalX(85)
                    setFocalY(50)
                  }
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="center center">Center</option>
                <option value="top center">Top Center</option>
                <option value="bottom center">Bottom Center</option>
                <option value="left center">Left Center</option>
                <option value="right center">Right Center</option>
                <option value={`${focalX}% ${focalY}%`}>
                  Custom Focal ({focalX}% {focalY}%)
                </option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
                  Width (px)
                </label>
                <input
                  type="number"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  placeholder="Auto"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5c3a2a] mb-1">
                  Height (px)
                </label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="Auto"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Publish Confirmation Banner */}
          {confirmPublish && (
            <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
                <AlertTriangle className="h-5 w-5 text-amber-700 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Confirm Publishing Replacement</p>
                  <p>
                    This will update <strong>{item.imageName}</strong> ({item.pageName} ·{' '}
                    {item.sectionName}) on the live website and archive the previous image
                    in replacement history.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmPublish(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handlePublish}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                >
                  <Check className="h-4 w-4" /> Yes, Publish Now
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={handleCancelDraft}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
            {item.draft ? 'Discard Staged Draft' : 'Cancel'}
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={saving || uploadingTarget !== null}
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#b8933f] bg-[#fefbf2] text-xs sm:text-sm font-semibold text-[#4a0e0e] hover:bg-[#f5e8c8]/60 disabled:opacity-50"
            >
              <Save className="h-4 w-4" /> Save Changes (Draft)
            </button>
            <button
              type="button"
              disabled={saving || uploadingTarget !== null}
              onClick={() => setConfirmPublish(true)}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#9b1c1c] hover:bg-[#7f1d1d] disabled:opacity-50"
            >
              <Send className="h-4 w-4" /> Publish Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
