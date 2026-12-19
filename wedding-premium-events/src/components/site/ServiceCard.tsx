'use client'

import React from 'react'
import Link from 'next/link'
import ManagedImage from './ManagedImage'

export interface ServiceItem {
  id?: string
  title: string
  category: string
  imageKey: string
  image: string
  alt?: string
  description: string
  features: string[]
}

export default function ServiceCard({ service }: { service: ServiceItem }) {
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
          defaultObjectPosition="50% 25%"
          loading="lazy"
          width={800}
          height={600}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div
          className="absolute inset-0 transition-opacity duration-300 group-hover:opacity-70"
          style={{
            background: 'linear-gradient(0deg, rgba(74,14,14,0.72) 0%, transparent 55%)',
          }}
        />
        <div className="absolute top-3 left-3">
          <span
            className="px-3 py-1 rounded-full text-xs font-semibold"
            style={{
              background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
              color: '#1a0a0a',
            }}
          >
            {service.category}
          </span>
        </div>
        <div className="absolute bottom-3 left-4 right-4">
          <h3
            className="text-white font-bold text-lg leading-snug"
            style={{
              fontFamily: 'var(--font-playfair), Playfair Display, serif',
              opacity: 0.96,
            }}
          >
            {service.title}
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
          <Link
            href="/contact"
            className="text-sm font-semibold inline-flex items-center gap-1 transition-all"
            style={{ color: 'var(--crimson)' }}
          >
            Book this service{' '}
            <span className="ml-1 transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </article>
  )
}
