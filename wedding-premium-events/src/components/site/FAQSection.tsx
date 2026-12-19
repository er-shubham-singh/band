'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { FiChevronDown } from 'react-icons/fi'
import { homeFaqs } from '@/data/faqs'

export default function FAQSection() {
  const [openIndices, setOpenIndices] = useState<number[]>([0])

  const toggleItem = (index: number) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    )
  }

  return (
    <section className="w-full py-16 sm:py-24" style={{ background: 'var(--ivory)' }}>
      <div className="section-frame max-w-4xl">
        <div className="text-center mb-12">
          <span className="section-label">FREQUENTLY ASKED QUESTIONS</span>
          <h2
            className="mt-3 text-3xl sm:text-4xl font-bold"
            style={{
              fontFamily: 'var(--font-playfair), Playfair Display, serif',
              color: 'var(--maroon)',
            }}
          >
            Wedding Band &amp; DJ on Wheels in Dehradun: Your Questions Answered
          </h2>
          <div className="gold-divider w-24 mx-auto mt-5" />
        </div>

        <div className="space-y-4">
          {homeFaqs.map((faq, index) => {
            const isOpen = openIndices.includes(index)
            const headingId = `faq-heading-${index}`
            const panelId = `faq-panel-${index}`

            return (
              <div key={faq.question} className="card-royal overflow-hidden">
                <button
                  type="button"
                  id={headingId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(index)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#fefbf2]"
                >
                  <h3
                    className="text-base sm:text-lg font-bold m-0"
                    style={{
                      fontFamily: 'var(--font-playfair), Playfair Display, serif',
                      color: 'var(--maroon)',
                    }}
                  >
                    {faq.question}
                  </h3>
                  <FiChevronDown
                    className={`h-5 w-5 flex-shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    style={{ color: 'var(--gold)' }}
                    aria-hidden="true"
                  />
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={headingId}
                  className={`grid transition-all duration-300 ease-in-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p
                      className="px-6 pb-5 pt-1 text-sm sm:text-base leading-7 m-0"
                      style={{ color: 'var(--text-mid)' }}
                    >
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/contact"
            className="text-sm font-semibold inline-flex items-center gap-1 hover:underline"
            style={{ color: 'var(--crimson)' }}
          >
            Have more questions? Contact us →
          </Link>
        </div>
      </div>
    </section>
  )
}
