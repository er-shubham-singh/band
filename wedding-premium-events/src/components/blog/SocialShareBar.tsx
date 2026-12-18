'use client'

import React, { useState } from 'react'
import { FiCheck, FiLink2, FiShare2 } from 'react-icons/fi'
import {
  RiFacebookFill,
  RiLinkedinFill,
  RiTwitterXFill,
  RiWhatsappLine,
} from 'react-icons/ri'

export default function SocialShareBar({
  url,
  title,
}: {
  url: string
  title: string
}) {
  const [copied, setCopied] = useState(false)

  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard fallback ignored
    }
  }

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 bg-white"
      style={{ border: '1px solid rgba(184,147,63,0.2)' }}
    >
      <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--maroon)' }}>
        <FiShare2 className="h-4 w-4" style={{ color: 'var(--gold)' }} />
        Share this celebration guide
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on WhatsApp"
          className="h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold text-white"
          style={{ background: '#25d366' }}
        >
          <RiWhatsappLine className="h-4 w-4" /> WhatsApp
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Facebook"
          className="h-9 w-9 rounded-full inline-flex items-center justify-center text-white"
          style={{ background: '#1877f2' }}
        >
          <RiFacebookFill className="h-4 w-4" />
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          className="h-9 w-9 rounded-full inline-flex items-center justify-center text-white"
          style={{ background: '#111827' }}
        >
          <RiTwitterXFill className="h-4 w-4" />
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LinkedIn"
          className="h-9 w-9 rounded-full inline-flex items-center justify-center text-white"
          style={{ background: '#0a66c2' }}
        >
          <RiLinkedinFill className="h-4 w-4" />
        </a>
        <button
          type="button"
          onClick={copyLink}
          className="h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold transition"
          style={{
            background: 'var(--ivory)',
            color: 'var(--maroon)',
            border: '1px solid rgba(184,147,63,0.35)',
          }}
        >
          {copied ? <FiCheck className="h-3.5 w-3.5" /> : <FiLink2 className="h-3.5 w-3.5" />}
          {copied ? 'Copied!' : 'Copy Link'}
        </button>
      </div>
    </div>
  )
}
