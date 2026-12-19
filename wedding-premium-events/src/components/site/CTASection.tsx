'use client'

import React from 'react'
import Link from 'next/link'
import { FiArrowRight, FiPhone } from 'react-icons/fi'

const DEFAULT_CTA_DESCRIPTION =
  'Contact our team today to plan your baraat. We offer custom wedding band and DJ packages tailored to your vision and budget.'

export default function CTASection({
  description = DEFAULT_CTA_DESCRIPTION,
}: {
  description?: string
}) {
  return (
    <section
      className="w-full py-20 sm:py-28 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #7f1d1d 0%, #9b1c1c 40%, #4a0e0e 100%)',
      }}
    >
      {/* Decorative */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-0 w-64 h-64 opacity-10 rounded-full"
          style={{
            background: 'radial-gradient(circle, #b8933f 0%, transparent 70%)',
            transform: 'translate(-20%,-20%)',
          }}
        />
        <div
          className="absolute bottom-0 right-0 w-80 h-80 opacity-10 rounded-full"
          style={{
            background: 'radial-gradient(circle, #b8933f 0%, transparent 70%)',
            transform: 'translate(20%,20%)',
          }}
        />
        <svg className="absolute inset-0 w-full h-full opacity-5" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="dots" width="30" height="30" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" fill="#f5e8c8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots)" />
        </svg>
      </div>

      <div className="section-frame relative">
        <div className="text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-px w-16" style={{ background: 'rgba(184,147,63,0.5)' }} />
            <span className="section-label" style={{ color: '#f5e8c8', opacity: 0.7 }}>
              BOOK YOUR CELEBRATION
            </span>
            <div className="h-px w-16" style={{ background: 'rgba(184,147,63,0.5)' }} />
          </div>
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6"
            style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
          >
            Let’s Make Your Wedding{' '}
            <br />
            <span style={{ color: '#f5e8c8', fontStyle: 'italic' }}>Unforgettable</span>
          </h2>
          <p
            className="text-lg mb-10"
            style={{ color: 'rgba(255,255,255,0.78)', fontWeight: 300 }}
          >
            {description}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact" className="btn-gold gap-2 text-base">
              Request a Quote <FiArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="tel:+918630920806"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 px-7 py-3.5 text-sm font-semibold transition-all duration-300 hover:bg-white/10"
              style={{ borderColor: 'rgba(255,255,255,0.35)', color: 'white' }}
            >
              <FiPhone className="h-4 w-4" /> Call 86309 20806
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
