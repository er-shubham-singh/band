'use client'

import React, { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import AdminShell from '@/components/admin/AdminShell'
import { clientApiFetch, type SiteSettings } from '@/lib/api'

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  )

  const [siteName, setSiteName] = useState('Great Popular Band')
  const [siteUrl, setSiteUrl] = useState('https://www.greatpopularband.com')
  const [blogTitle, setBlogTitle] = useState('')
  const [blogDescription, setBlogDescription] = useState('')
  const [defaultMetaTitle, setDefaultMetaTitle] = useState('')
  const [defaultMetaDescription, setDefaultMetaDescription] = useState('')
  const [defaultKeywordsText, setDefaultKeywordsText] = useState('')
  const [defaultOgImage, setDefaultOgImage] = useState('')
  const [twitterHandle, setTwitterHandle] = useState('')
  const [postsPerPage, setPostsPerPage] = useState(9)
  const [robotsIndexSite, setRobotsIndexSite] = useState(true)

  useEffect(() => {
    clientApiFetch<{ settings: SiteSettings }>('/admin/settings')
      .then((res) => {
        const s = res.data.settings
        setSiteName(s.siteName || 'Great Popular Band')
        setSiteUrl(s.siteUrl || 'https://www.greatpopularband.com')
        setBlogTitle(s.blogTitle || '')
        setBlogDescription(s.blogDescription || '')
        setDefaultMetaTitle(s.defaultMetaTitle || '')
        setDefaultMetaDescription(s.defaultMetaDescription || '')
        setDefaultKeywordsText((s.defaultKeywords || []).join(', '))
        setDefaultOgImage(s.defaultOgImage || '')
        setTwitterHandle(s.twitterHandle || '')
        setPostsPerPage(s.postsPerPage || 9)
        setRobotsIndexSite(s.robotsIndexSite ?? true)
      })
      .catch((err) => {
        setNotice({
          type: 'error',
          text: err instanceof Error ? err.message : 'Failed to load settings',
        })
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setNotice(null)
    try {
      await clientApiFetch('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          siteName: siteName.trim(),
          siteUrl: siteUrl.trim(),
          blogTitle: blogTitle.trim(),
          blogDescription: blogDescription.trim(),
          defaultMetaTitle: defaultMetaTitle.trim(),
          defaultMetaDescription: defaultMetaDescription.trim(),
          defaultKeywords: defaultKeywordsText
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean),
          defaultOgImage: defaultOgImage.trim(),
          twitterHandle: twitterHandle.trim(),
          postsPerPage: Number(postsPerPage) || 9,
          robotsIndexSite,
        }),
      })
      setNotice({ type: 'success', text: 'Global SEO settings saved.' })
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save settings',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminShell
      title="Global SEO Settings"
      subtitle="Manage default metadata, blog title, Open Graph fallback, and robots indexing"
    >
      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          Loading SEO settings...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-white p-6 sm:p-8 border border-[#b8933f]/25 space-y-5 max-w-3xl shadow-sm"
        >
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

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
                Site Name
              </label>
              <input
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
                Canonical Site URL
              </label>
              <input
                type="url"
                value={siteUrl}
                onChange={(e) => setSiteUrl(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
              Blog Homepage Heading
            </label>
            <input
              type="text"
              value={blogTitle}
              onChange={(e) => setBlogTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
              Blog Homepage Intro
            </label>
            <textarea
              rows={2}
              value={blogDescription}
              onChange={(e) => setBlogDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
              Default Blog Meta Title
            </label>
            <input
              type="text"
              value={defaultMetaTitle}
              onChange={(e) => setDefaultMetaTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
              Default Blog Meta Description
            </label>
            <textarea
              rows={2}
              value={defaultMetaDescription}
              onChange={(e) => setDefaultMetaDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
              Default Keywords (comma-separated)
            </label>
            <input
              type="text"
              value={defaultKeywordsText}
              onChange={(e) => setDefaultKeywordsText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
                Default OG Image URL
              </label>
              <input
                type="text"
                value={defaultOgImage}
                onChange={(e) => setDefaultOgImage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
                Posts Per Page
              </label>
              <input
                type="number"
                min={3}
                max={24}
                value={postsPerPage}
                onChange={(e) => setPostsPerPage(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c3a2a] mb-1">
              Twitter / X Handle (optional)
            </label>
            <input
              type="text"
              value={twitterHandle}
              onChange={(e) => setTwitterHandle(e.target.value)}
              placeholder="@greatpopularband"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={robotsIndexSite}
              onChange={(e) => setRobotsIndexSite(e.target.checked)}
              className="rounded border-slate-300 text-[#9b1c1c]"
            />
            <span>
              Allow search engine indexing in <code>robots.txt</code> &amp; blog archive
            </span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-[#9b1c1c] hover:bg-[#7f1d1d] disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save SEO Settings'}
          </button>
        </form>
      )}
    </AdminShell>
  )
}
