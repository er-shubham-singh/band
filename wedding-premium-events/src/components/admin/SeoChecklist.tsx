'use client'

import React from 'react'
import { CheckCircle2, AlertCircle } from 'lucide-react'

interface SeoChecklistProps {
  title: string
  slug: string
  metaTitle: string
  metaDescription: string
  focusKeyword: string
  featuredImageUrl: string
  featuredImageAlt: string
  contentHtml: string
  noIndex: boolean
}

export default function SeoChecklist({
  title,
  slug,
  metaTitle,
  metaDescription,
  focusKeyword,
  featuredImageUrl,
  featuredImageAlt,
  contentHtml,
  noIndex,
}: SeoChecklistProps) {
  const plainText = contentHtml.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  const wordCount = plainText ? plainText.split(/\s+/).length : 0
  const kw = focusKeyword.trim().toLowerCase()
  const effectiveMetaTitle = (metaTitle || title).trim()
  const hasSubheadings = /<h[23][^>]*>/i.test(contentHtml)
  const hasInternalLink =
    /href=["']\/(contact|packages|services|about|gallery|blog)/i.test(contentHtml) ||
    /greatpopularband\.com/i.test(contentHtml)

  const checks = [
    {
      label: `Meta title length (${effectiveMetaTitle.length}/60 chars)`,
      pass: effectiveMetaTitle.length >= 30 && effectiveMetaTitle.length <= 65,
    },
    {
      label: `Meta description length (${metaDescription.trim().length}/160 chars)`,
      pass:
        metaDescription.trim().length >= 100 &&
        metaDescription.trim().length <= 165,
    },
    {
      label: 'Featured image & ALT text provided',
      pass: Boolean(featuredImageUrl.trim()) && Boolean(featuredImageAlt.trim()),
    },
    {
      label: `Article depth (${wordCount} words, 300+ recommended)`,
      pass: wordCount >= 300,
    },
    {
      label: 'Structured subheadings (H2 / H3) present',
      pass: hasSubheadings,
    },
    {
      label: 'Internal link to booking/packages/services included',
      pass: hasInternalLink,
    },
    {
      label: kw
        ? `Focus keyword "${focusKeyword}" appears in title & body`
        : 'Set a Focus Keyword for targeted SEO checks',
      pass:
        Boolean(kw) &&
        (title.toLowerCase().includes(kw) || slug.toLowerCase().includes(kw)) &&
        plainText.toLowerCase().includes(kw),
    },
    {
      label: noIndex
        ? 'Search indexing is DISABLED (noindex)'
        : 'Search indexing is enabled (index)',
      pass: !noIndex,
    },
  ]

  const passedCount = checks.filter((c) => c.pass).length

  return (
    <div className="rounded-2xl bg-white p-5 border border-[#b8933f]/25 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#4a0e0e]">SEO Analysis Checklist</h3>
        <span
          className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
          style={{
            background:
              passedCount >= 6 ? '#dcfce7' : passedCount >= 4 ? '#fef3c7' : '#fee2e2',
            color:
              passedCount >= 6 ? '#166534' : passedCount >= 4 ? '#92400e' : '#991b1b',
          }}
        >
          {passedCount}/{checks.length} Passed
        </span>
      </div>

      <ul className="space-y-2">
        {checks.map((check) => (
          <li key={check.label} className="flex items-start gap-2 text-xs">
            {check.pass ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
            )}
            <span className={check.pass ? 'text-slate-700' : 'text-slate-600'}>
              {check.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
