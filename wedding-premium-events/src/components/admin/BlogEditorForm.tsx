'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Save,
  Send,
  Eye,
  Clock,
  Copy,
  Trash2,
  EyeOff,
  Image as ImageIcon,
  Plus,
} from 'lucide-react'
import RichTextEditor from './RichTextEditor'
import SeoChecklist from './SeoChecklist'
import MediaPickerModal from './MediaPickerModal'
import {
  clientApiFetch,
  resolveMediaUrl,
  type BlogPost,
  type Category,
  type Tag,
} from '@/lib/api'

function slugifyInput(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function toDatetimeLocalValue(iso?: string | null) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`
}

export default function BlogEditorForm({ postId }: { postId?: string }) {
  const router = useRouter()
  const isEdit = Boolean(postId)

  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  )

  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [quickCatName, setQuickCatName] = useState('')
  const [quickTagName, setQuickTagName] = useState('')

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [excerpt, setExcerpt] = useState('')
  const [contentHtml, setContentHtml] = useState('')
  const [contentJson, setContentJson] = useState<unknown>(null)

  const [featuredImageUrl, setFeaturedImageUrl] = useState('')
  const [featuredImageAlt, setFeaturedImageAlt] = useState('')
  const [featuredImageCaption, setFeaturedImageCaption] = useState('')
  const [featuredMediaId, setFeaturedMediaId] = useState<string | null>(null)
  const [featuredPickerOpen, setFeaturedPickerOpen] = useState(false)

  const [categoryId, setCategoryId] = useState<string>('')
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
  const [isFeatured, setIsFeatured] = useState(false)

  const [authorName, setAuthorName] = useState('Great Popular Band Editorial')
  const [authorRole, setAuthorRole] = useState('Royal Baraat Specialists')
  const [authorBio, setAuthorBio] = useState('')

  const [status, setStatus] = useState<BlogPost['status']>('draft')
  const [scheduledFor, setScheduledFor] = useState('')
  const [previewToken, setPreviewToken] = useState('')

  // SEO fields
  const [metaTitle, setMetaTitle] = useState('')
  const [metaDescription, setMetaDescription] = useState('')
  const [focusKeyword, setFocusKeyword] = useState('')
  const [keywordsText, setKeywordsText] = useState('')
  const [canonicalUrl, setCanonicalUrl] = useState('')
  const [ogTitle, setOgTitle] = useState('')
  const [ogDescription, setOgDescription] = useState('')
  const [ogImage, setOgImage] = useState('')
  const [twitterTitle, setTwitterTitle] = useState('')
  const [twitterDescription, setTwitterDescription] = useState('')
  const [twitterImage, setTwitterImage] = useState('')
  const [noIndex, setNoIndex] = useState(false)
  const [noFollow, setNoFollow] = useState(false)

  useEffect(() => {
    Promise.all([
      clientApiFetch<{ categories: Category[] }>('/admin/categories'),
      clientApiFetch<{ tags: Tag[] }>('/admin/tags'),
    ])
      .then(([catRes, tagRes]) => {
        setCategories(catRes.data.categories || [])
        setTags(tagRes.data.tags || [])
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!postId) return
    setLoading(true)
    clientApiFetch<{ post: BlogPost }>(`/admin/blogs/${postId}`)
      .then((res) => {
        const p = res.data.post
        setTitle(p.title || '')
        setSlug(p.slug || '')
        setSlugTouched(true)
        setExcerpt(p.excerpt || '')
        setContentHtml(p.contentHtml || '')
        setContentJson(p.contentJson || null)
        setFeaturedImageUrl(p.featuredImage?.url || '')
        setFeaturedImageAlt(p.featuredImage?.alt || '')
        setFeaturedImageCaption(p.featuredImage?.caption || '')
        setFeaturedMediaId(p.featuredImage?.mediaId || null)
        setCategoryId(p.category?._id || '')
        setSelectedTagIds((p.tags || []).map((t) => t._id))
        setIsFeatured(Boolean(p.isFeatured))
        setAuthorName(p.authorName || '')
        setAuthorRole(p.authorRole || '')
        setAuthorBio(p.authorBio || '')
        setStatus(p.status || 'draft')
        setScheduledFor(toDatetimeLocalValue(p.scheduledFor))
        setPreviewToken(p.previewToken || '')

        setMetaTitle(p.seo?.metaTitle || '')
        setMetaDescription(p.seo?.metaDescription || '')
        setFocusKeyword(p.seo?.focusKeyword || '')
        setKeywordsText((p.seo?.keywords || []).join(', '))
        setCanonicalUrl(p.seo?.canonicalUrl || '')
        setOgTitle(p.seo?.ogTitle || '')
        setOgDescription(p.seo?.ogDescription || '')
        setOgImage(p.seo?.ogImage || '')
        setTwitterTitle(p.seo?.twitterTitle || '')
        setTwitterDescription(p.seo?.twitterDescription || '')
        setTwitterImage(p.seo?.twitterImage || '')
        setNoIndex(Boolean(p.seo?.noIndex))
        setNoFollow(Boolean(p.seo?.noFollow))
      })
      .catch((err) => {
        setNotice({
          type: 'error',
          text: err instanceof Error ? err.message : 'Failed to load blog post',
        })
      })
      .finally(() => setLoading(false))
  }, [postId])

  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (!slugTouched) {
      setSlug(slugifyInput(val))
    }
  }

  const toggleTag = (id: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleQuickCreateCategory = async () => {
    if (!quickCatName.trim()) return
    try {
      const res = await clientApiFetch<{ category: Category }>('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: quickCatName.trim() }),
      })
      const created = res.data.category
      setCategories((prev) => [...prev, created])
      setCategoryId(created._id)
      setQuickCatName('')
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not create category',
      })
    }
  }

  const handleQuickCreateTag = async () => {
    if (!quickTagName.trim()) return
    try {
      const res = await clientApiFetch<{ tag: Tag }>('/admin/tags', {
        method: 'POST',
        body: JSON.stringify({ name: quickTagName.trim() }),
      })
      const created = res.data.tag
      setTags((prev) => [...prev, created])
      setSelectedTagIds((prev) => [...prev, created._id])
      setQuickTagName('')
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not create tag',
      })
    }
  }

  const buildPayload = (targetStatus: BlogPost['status']) => ({
    title: title.trim(),
    slug: slug.trim() || undefined,
    excerpt: excerpt.trim(),
    contentHtml,
    contentJson,
    featuredImage: {
      url: featuredImageUrl.trim(),
      alt: featuredImageAlt.trim(),
      caption: featuredImageCaption.trim(),
      mediaId: featuredMediaId,
    },
    category: categoryId || null,
    tags: selectedTagIds,
    authorName: authorName.trim(),
    authorRole: authorRole.trim(),
    authorBio: authorBio.trim(),
    status: targetStatus,
    scheduledFor:
      targetStatus === 'scheduled' && scheduledFor
        ? new Date(scheduledFor).toISOString()
        : null,
    isFeatured,
    seo: {
      metaTitle: metaTitle.trim(),
      metaDescription: metaDescription.trim(),
      focusKeyword: focusKeyword.trim(),
      keywords: keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      canonicalUrl: canonicalUrl.trim(),
      ogTitle: ogTitle.trim(),
      ogDescription: ogDescription.trim(),
      ogImage: ogImage.trim(),
      twitterTitle: twitterTitle.trim(),
      twitterDescription: twitterDescription.trim(),
      twitterImage: twitterImage.trim(),
      noIndex,
      noFollow,
    },
  })

  const saveArticle = async (
    targetStatus: BlogPost['status'],
    openPreviewAfter = false
  ) => {
    if (!title.trim() || title.trim().length < 3) {
      setNotice({ type: 'error', text: 'Please enter a title (at least 3 characters).' })
      return
    }
    if (targetStatus === 'scheduled' && !scheduledFor) {
      setNotice({
        type: 'error',
        text: 'Please choose a future date and time to schedule publication.',
      })
      return
    }

    setSaving(true)
    setNotice(null)
    try {
      const payload = buildPayload(targetStatus)
      const res = isEdit
        ? await clientApiFetch<{ post: BlogPost }>(`/admin/blogs/${postId}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await clientApiFetch<{ post: BlogPost }>('/admin/blogs', {
            method: 'POST',
            body: JSON.stringify(payload),
          })

      const saved = res.data.post
      setStatus(saved.status)
      setSlug(saved.slug)
      setPreviewToken(saved.previewToken || '')
      setNotice({
        type: 'success',
        text: `Article saved (${saved.status}).`,
      })

      if (openPreviewAfter) {
        const previewUrl = `/blog/${saved.slug}?previewToken=${encodeURIComponent(
          saved.previewToken || ''
        )}`
        window.open(previewUrl, '_blank', 'noopener,noreferrer')
      }

      if (!isEdit) {
        router.replace(`/admin/blogs/edit/${saved._id}`)
      }
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save blog post',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDuplicate = async () => {
    if (!postId) return
    setSaving(true)
    try {
      const res = await clientApiFetch<{ post: BlogPost }>(
        `/admin/blogs/${postId}/duplicate`,
        { method: 'POST' }
      )
      router.push(`/admin/blogs/edit/${res.data.post._id}`)
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to duplicate post',
      })
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!postId) return
    if (!window.confirm('Are you sure you want to permanently delete this article?')) {
      return
    }
    setSaving(true)
    try {
      await clientApiFetch(`/admin/blogs/${postId}`, { method: 'DELETE' })
      router.push('/admin/blogs')
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete post',
      })
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center text-sm text-slate-500">
        Loading blog editor...
      </div>
    )
  }

  return (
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

      {/* Action Bar */}
      <div className="rounded-2xl bg-white p-4 border border-[#b8933f]/25 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="font-semibold uppercase tracking-wider text-[#5c3a2a]">
            Status:
          </span>
          <span className="px-3 py-1 rounded-full font-semibold uppercase bg-[#f5e8c8] text-[#4a0e0e]">
            {status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => saveArticle(status === 'published' ? 'published' : 'draft')}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> Save Draft
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveArticle(status, true)}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold border border-[#b8933f] bg-[#fefbf2] text-[#4a0e0e] hover:bg-[#f5e8c8]/50 disabled:opacity-50"
          >
            <Eye className="h-4 w-4" /> Preview
          </button>

          {status === 'published' ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => saveArticle('unpublished')}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold bg-amber-100 text-amber-900 hover:bg-amber-200 disabled:opacity-50"
            >
              <EyeOff className="h-4 w-4" /> Unpublish
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => saveArticle('published')}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#9b1c1c] hover:bg-[#7f1d1d] disabled:opacity-50"
            >
              <Send className="h-4 w-4" /> Publish Now
            </button>
          )}

          {isEdit && (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={handleDuplicate}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                <Copy className="h-4 w-4" /> Duplicate
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold border border-red-200 text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] items-start">
        {/* Main Column */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-6 border border-[#b8933f]/25 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1.5">
                Article Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., How to Plan a Royal Wedding Baraat in Dehradun"
                className="w-full rounded-xl border border-[#b8933f]/30 bg-[#fdf8f1] px-4 py-3 text-base font-semibold outline-none focus:border-[#9b1c1c]"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1.5">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true)
                    setSlug(slugifyInput(e.target.value))
                  }}
                  placeholder="royal-wedding-baraat-dehradun"
                  className="w-full rounded-xl border border-[#b8933f]/30 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#9b1c1c]"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  /blog/{slug || 'your-article-slug'}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1.5">
                  Excerpt / Summary
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Concise 1–2 sentence summary for blog cards and readers..."
                  className="w-full rounded-xl border border-[#b8933f]/30 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#9b1c1c]"
                />
              </div>
            </div>
          </div>

          {/* TipTap Rich Text Editor */}
          <RichTextEditor
            valueHtml={contentHtml}
            onChange={(html, json) => {
              setContentHtml(html)
              setContentJson(json)
            }}
          />

          {/* SEO Settings Card */}
          <div className="rounded-2xl bg-white p-6 border border-[#b8933f]/25 space-y-5">
            <h2
              className="text-lg font-bold text-[#4a0e0e]"
              style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
            >
              Search Engine Optimization (SEO) &amp; Social Metadata
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
                  Meta Title ({(metaTitle || title).length}/60)
                </label>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder={title || 'Unique SEO title'}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#9b1c1c]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
                  Focus Keyword
                </label>
                <input
                  type="text"
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                  placeholder="e.g., wedding baraat band"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#9b1c1c]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
                Meta Description ({metaDescription.length}/160)
              </label>
              <textarea
                rows={2}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Compelling meta description for Google search snippets (120–160 chars)..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#9b1c1c]"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
                  SEO Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  placeholder="wedding band, punjabi dhol, dj on wheels, royal baggi"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#9b1c1c]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
                  Canonical URL (optional override)
                </label>
                <input
                  type="text"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  placeholder={`https://www.greatpopularband.com/blog/${slug || 'slug'}`}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#9b1c1c]"
                />
              </div>
            </div>

            {/* Robots Controls */}
            <div className="flex flex-wrap gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noIndex}
                  onChange={(e) => setNoIndex(e.target.checked)}
                  className="rounded border-slate-300 text-[#9b1c1c]"
                />
                <span>
                  <strong>noindex</strong> (Exclude from Google &amp; XML sitemap)
                </span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noFollow}
                  onChange={(e) => setNoFollow(e.target.checked)}
                  className="rounded border-slate-300 text-[#9b1c1c]"
                />
                <span>
                  <strong>nofollow</strong> (Do not follow links on page)
                </span>
              </label>
            </div>

            {/* OG & Twitter overrides */}
            <details className="pt-2 border-t border-slate-200">
              <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-[#9b1c1c]">
                Open Graph &amp; Twitter Card Overrides (Optional)
              </summary>
              <div className="mt-4 grid sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={ogTitle}
                  onChange={(e) => setOgTitle(e.target.value)}
                  placeholder="OG Title (defaults to Meta Title)"
                  className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={ogImage}
                  onChange={(e) => setOgImage(e.target.value)}
                  placeholder="OG Image URL (defaults to Featured Image)"
                  className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={ogDescription}
                  onChange={(e) => setOgDescription(e.target.value)}
                  placeholder="OG Description"
                  className="sm:col-span-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={twitterTitle}
                  onChange={(e) => setTwitterTitle(e.target.value)}
                  placeholder="Twitter Title"
                  className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={twitterImage}
                  onChange={(e) => setTwitterImage(e.target.value)}
                  placeholder="Twitter Image URL"
                  className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={twitterDescription}
                  onChange={(e) => setTwitterDescription(e.target.value)}
                  placeholder="Twitter Description"
                  className="sm:col-span-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
            </details>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Schedule & Feature Controls */}
          <div className="rounded-2xl bg-white p-5 border border-[#b8933f]/25 space-y-4">
            <h3 className="text-sm font-bold text-[#4a0e0e]">Publishing &amp; Schedule</h3>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Schedule Publication (Date &amp; Time)
              </label>
              <input
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                disabled={saving || !scheduledFor}
                onClick={() => saveArticle('scheduled')}
                className="mt-2 w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold bg-[#f5e8c8] text-[#4a0e0e] hover:bg-[#ebd7a7] disabled:opacity-45"
              >
                <Clock className="h-3.5 w-3.5" /> Schedule Article
              </button>
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer pt-2 border-t border-slate-100">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="rounded border-slate-300 text-[#9b1c1c]"
              />
              <span>Pin as Featured Article on /blog</span>
            </label>

            {previewToken && slug && (
              <p className="text-[11px] text-slate-500 break-all">
                Preview link ready for /blog/{slug}
              </p>
            )}
          </div>

          {/* Featured Image */}
          <div className="rounded-2xl bg-white p-5 border border-[#b8933f]/25 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#4a0e0e]">Featured Image</h3>
              <button
                type="button"
                onClick={() => setFeaturedPickerOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9b1c1c] hover:underline"
              >
                <ImageIcon className="h-3.5 w-3.5" /> Choose / Upload
              </button>
            </div>

            {featuredImageUrl ? (
              <img
                src={resolveMediaUrl(featuredImageUrl)}
                alt={featuredImageAlt || 'Featured preview'}
                className="w-full h-40 object-cover rounded-xl border border-slate-200"
              />
            ) : (
              <button
                type="button"
                onClick={() => setFeaturedPickerOpen(true)}
                className="w-full h-32 rounded-xl border-2 border-dashed border-[#b8933f]/40 flex flex-col items-center justify-center text-xs text-[#5c3a2a] hover:bg-[#fdf8f1]"
              >
                <ImageIcon className="h-6 w-6 mb-1 text-[#b8933f]" />
                Select or Upload Cover Image
              </button>
            )}

            <input
              type="text"
              value={featuredImageUrl}
              onChange={(e) => setFeaturedImageUrl(e.target.value)}
              placeholder="Image URL"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={featuredImageAlt}
              onChange={(e) => setFeaturedImageAlt(e.target.value)}
              placeholder="Image ALT text (required for SEO)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={featuredImageCaption}
              onChange={(e) => setFeaturedImageCaption(e.target.value)}
              placeholder="Optional caption"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          {/* Category & Tags */}
          <div className="rounded-2xl bg-white p-5 border border-[#b8933f]/25 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#4a0e0e] mb-2">Category</h3>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <div className="mt-2 flex gap-1.5">
                <input
                  type="text"
                  value={quickCatName}
                  onChange={(e) => setQuickCatName(e.target.value)}
                  placeholder="Quick add category..."
                  className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={handleQuickCreateCategory}
                  className="px-2.5 py-1.5 rounded-lg bg-[#9b1c1c] text-white text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <h3 className="text-sm font-bold text-[#4a0e0e] mb-2">Tags</h3>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                {tags.map((tag) => {
                  const active = selectedTagIds.includes(tag._id)
                  return (
                    <button
                      key={tag._id}
                      type="button"
                      onClick={() => toggleTag(tag._id)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                        active
                          ? 'bg-[#9b1c1c] text-white border-[#9b1c1c]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#b8933f]'
                      }`}
                    >
                      #{tag.name}
                    </button>
                  )
                })}
              </div>
              <div className="mt-2 flex gap-1.5">
                <input
                  type="text"
                  value={quickTagName}
                  onChange={(e) => setQuickTagName(e.target.value)}
                  placeholder="Quick add tag..."
                  className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={handleQuickCreateTag}
                  className="px-2.5 py-1.5 rounded-lg bg-[#9b1c1c] text-white text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Author Info */}
          <div className="rounded-2xl bg-white p-5 border border-[#b8933f]/25 space-y-3">
            <h3 className="text-sm font-bold text-[#4a0e0e]">Author Information</h3>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Author Name"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={authorRole}
              onChange={(e) => setAuthorRole(e.target.value)}
              placeholder="Author Role"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={authorBio}
              onChange={(e) => setAuthorBio(e.target.value)}
              placeholder="Short author bio"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          {/* SEO Checklist */}
          <SeoChecklist
            title={title}
            slug={slug}
            metaTitle={metaTitle}
            metaDescription={metaDescription}
            focusKeyword={focusKeyword}
            featuredImageUrl={featuredImageUrl}
            featuredImageAlt={featuredImageAlt}
            contentHtml={contentHtml}
            noIndex={noIndex}
          />
        </div>
      </div>

      <MediaPickerModal
        open={featuredPickerOpen}
        onClose={() => setFeaturedPickerOpen(false)}
        onSelect={({ url, alt, caption, mediaId }) => {
          setFeaturedImageUrl(url)
          if (alt) setFeaturedImageAlt(alt)
          if (caption) setFeaturedImageCaption(caption)
          if (mediaId) setFeaturedMediaId(mediaId)
        }}
      />
    </div>
  )
}
