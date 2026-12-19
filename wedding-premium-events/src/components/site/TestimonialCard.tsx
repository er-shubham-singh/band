import React from 'react'

export interface TestimonialItem {
  name: string
  location: string
  message: string
  isDraft?: boolean
}

export default function TestimonialCard({
  testimonial,
}: {
  testimonial: TestimonialItem
}) {
  return (
    <div className="card-royal p-6 flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between gap-2">
        <span
          aria-hidden="true"
          className="text-3xl leading-none font-bold"
          style={{
            color: 'var(--gold)',
            fontFamily: 'var(--font-playfair), Playfair Display, serif',
          }}
        >
          &ldquo;
        </span>
      </div>
      <p
        className="text-sm leading-7 italic flex-1"
        style={{
          color: 'var(--text-mid)',
          fontFamily: 'var(--font-cormorant), Cormorant Garamond, serif',
          fontSize: '1.05rem',
        }}
      >
        &ldquo;{testimonial.message}&rdquo;
      </p>
      <div
        className="pt-3"
        style={{ borderTop: '1px solid rgba(184,147,63,0.15)' }}
      >
        <p
          className="text-sm font-semibold"
          style={{
            color: 'var(--maroon)',
            fontFamily: 'var(--font-playfair), Playfair Display, serif',
          }}
        >
          — {testimonial.name}, {testimonial.location}
        </p>
      </div>
    </div>
  )
}
