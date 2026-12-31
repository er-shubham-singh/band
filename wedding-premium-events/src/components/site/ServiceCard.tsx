'use client'

import React from 'react'
import Link from 'next/link'
import ManagedImage from './ManagedImage'

export interface ServiceItem {
  id?: string
  slug: string
  detailHref?: string
  titleHref?: string
  bookHref?: string
  title: string
  category: string
  imageKey: string
  image: string
  imagePosition?: string
  alt?: string
  bookAriaLabel?: string
  description: string
  features: string[]
}

export default function ServiceCard({
  service,
  showExploreMore = false,
}: {
  service: ServiceItem
  showExploreMore?: boolean
}) {
  const serviceSlug = service.slug || service.id || ''
  const bookHref =
    service.bookHref ||
    (showExploreMore && serviceSlug
      ? `/contact?service=${encodeURIComponent(serviceSlug)}`
      : '/contact')
  const detailHref = service.detailHref || `/services/${serviceSlug}`

  return (
    <article
      id={service.id}
      className="card-royal group overflow-hidden flex flex-col scroll-mt-24 h-full"
    >
      <div className="relative overflow-hidden aspect-[4/3] w-full bg-[#240808]">
        <ManagedImage
          imageKey={service.imageKey}
          fallbackSrc={service.image}
          fallbackAlt={service.alt || service.title}
          defaultObjectPosition={service.imagePosition || '50% 25%'}
          loading="lazy"
          width={800}
          height={600}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div
          className="absolute inset-0 z-[1] transition-opacity duration-300 group-hover:opacity-75"
          style={{
            background: 'linear-gradient(0deg, rgba(74,14,14,0.78) 0%, transparent 55%)',
          }}
        />
        <div className="absolute top-3 left-3 z-10">
          <span
            className="inline-block px-3 py-1 rounded-full text-xs font-semibold shadow-sm"
            style={{
              background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
              color: '#1a0a0a',
            }}
          >
            {service.category}
          </span>
        </div>
        <div className="absolute bottom-3 left-4 right-4 z-10">
          <h3
            className="text-white font-bold text-lg leading-snug"
            style={{
              fontFamily: 'var(--font-playfair), Playfair Display, serif',
              opacity: 0.98,
            }}
          >
            {service.titleHref ? (
              <Link
                href={service.titleHref}
                className="hover:text-[#F4D06F] transition-colors"
              >
                {service.title}
              </Link>
            ) : (
              service.title
            )}
          </h3>
        </div>
      </div>
      <div className="p-6 flex flex-col flex-1">
        <p className="text-sm leading-relaxed flex-1" style={{ color: 'var(--text-mid)' }}>
          {service.description}
        </p>
        <ul className="mt-4 space-y-1.5">
          {service.features.slice(0, 3).map((f) => (
            <li key={f} className="flex items-center gap-2 text-xs" style={{ color: '#5c3a2a' }}>
              <span style={{ color: 'var(--gold)' }}>✦</span> {f}
            </li>
          ))}
        </ul>
        <div
          className="mt-5 pt-4"
          style={{ borderTop: '1px solid rgba(184,147,63,0.15)' }}
        >
          {showExploreMore ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={detailHref}
                aria-label={`Explore more about ${service.title}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all hover:-translate-y-0.5"
                style={{
                  background: 'linear-gradient(135deg, #b8933f, #d4aa5a)',
                  color: '#1a0a0a',
                  boxShadow: '0 3px 12px rgba(184,147,63,0.28)',
                }}
              >
                Explore More <span aria-hidden="true">→</span>
              </Link>
              <Link
                href={bookHref}
                aria-label={service.bookAriaLabel || `Book ${service.title}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all hover:bg-[#9b1c1c] hover:text-white"
                style={{
                  borderColor: 'var(--crimson)',
                  color: 'var(--crimson)',
                }}
              >
                Book This Service
              </Link>
            </div>
          ) : (
            <Link
              href={bookHref}
              className="text-sm font-semibold inline-flex items-center gap-1 transition-all"
              style={{ color: 'var(--crimson)' }}
            >
              Book this service{' '}
              <span className="ml-1 transition-transform group-hover:translate-x-1">→</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
