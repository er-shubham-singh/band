import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { FiCalendar, FiClock, FiArrowRight } from 'react-icons/fi'
import type { BlogPost } from '@/lib/api'
import { resolveMediaUrl } from '@/lib/api'
import {
  isOptimizableImageSrc,
  resolveFallbackDimensions,
} from '@/lib/bandImageDimensions'

export function formatBlogDate(dateStr?: string | null) {
  if (!dateStr) return 'Recent'
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return 'Recent'
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function BlogCard({
  post,
  priority = false,
}: {
  post: BlogPost
  priority?: boolean
}) {
  const imageUrl = resolveMediaUrl(post.featuredImage?.url)
  const imageAlt = post.featuredImage?.alt || post.title
  const dims = resolveFallbackDimensions(imageUrl, 800, 600)

  return (
    <article className="card-royal group overflow-hidden flex flex-col h-full">
      <Link
        href={`/blog/${post.slug}`}
        className="relative block w-full overflow-hidden"
        style={{ background: 'var(--gold-pale)' }}
      >
        <Image
          src={imageUrl}
          alt={imageAlt}
          width={dims.width}
          height={dims.height}
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          unoptimized={!isOptimizableImageSrc(imageUrl)}
          priority={priority}
          fetchPriority={priority ? 'high' : undefined}
          loading={priority ? undefined : 'lazy'}
          className="block w-full h-auto object-contain"
        />
        {post.category && (
          <span
            className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold shadow-sm"
            style={{
              background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
              color: '#1a0a0a',
            }}
          >
            {post.category.name}
          </span>
        )}
      </Link>

      <div className="p-6 flex flex-col flex-1">
        <div
          className="flex items-center gap-4 text-xs mb-3"
          style={{ color: 'var(--text-mid)' }}
        >
          <span className="inline-flex items-center gap-1.5">
            <FiCalendar className="h-3.5 w-3.5" style={{ color: 'var(--gold)' }} />
            {formatBlogDate(post.publishedAt || post.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FiClock className="h-3.5 w-3.5" style={{ color: 'var(--gold)' }} />
            {post.readingTimeMinutes || 1} min read
          </span>
        </div>

        <h2
          className="text-xl font-bold mb-2.5 line-clamp-2 group-hover:text-[#9b1c1c] transition-colors"
          style={{
            fontFamily: 'var(--font-playfair), Playfair Display, serif',
            color: 'var(--maroon)',
          }}
        >
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h2>

        <p
          className="text-sm leading-6 line-clamp-3 flex-1"
          style={{ color: 'var(--text-mid)' }}
        >
          {post.excerpt ||
            'Explore wedding Baraat traditions, live band entertainment ideas, and expert celebration planning tips.'}
        </p>

        <div
          className="mt-5 pt-4 flex items-center justify-between"
          style={{ borderTop: '1px solid rgba(184,147,63,0.16)' }}
        >
          <span className="text-xs font-medium" style={{ color: 'var(--text-mid)' }}>
            By {post.authorName || 'Great Popular Band'}
          </span>
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold"
            style={{ color: 'var(--crimson)' }}
          >
            Read More
            <FiArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  )
}
