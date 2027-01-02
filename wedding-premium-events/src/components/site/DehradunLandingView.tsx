'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  FiArrowRight,
  FiCheck,
  FiChevronDown,
  FiClock,
  FiMail,
  FiMapPin,
  FiPhone,
  FiShield,
} from 'react-icons/fi'
import { RiWhatsappLine } from 'react-icons/ri'
import ManagedImage from '@/components/site/ManagedImage'
import {
  dehradunBookingSteps,
  dehradunFaqs,
  dehradunMomentBlocks,
  dehradunQuickFacts,
  dehradunReasons,
  dehradunServiceAreas,
} from '@/data/weddingBandDehradun'

interface DehradunServiceCard {
  title: string
  imageKey: string
  image: string
  imagePosition: string
  alt: string
  description: string
  links: Array<{ label: string; href: string }>
}

const landingServices: DehradunServiceCard[] = [
  {
    title: 'Wedding Band Teams',
    imageKey: 'services.wedding-band-teams',
    image: '/band/nineteen.jpg',
    imagePosition: '50% 62%',
    alt: 'Wedding band leading a baraat procession in Dehradun',
    description:
      'Uniformed brass band musicians performing classic wedding tunes, Bollywood melodies, and ceremonial fanfare for Dehradun baraats and venue arrivals.',
    links: [],
  },
  {
    title: 'Punjabi Dhol and Nagada',
    imageKey: 'services.punjabi-dhol',
    image: '/band/one.jpg',
    imagePosition: '50% 25%',
    alt: 'Punjabi Dhol and Nagada players performing at a Dehradun wedding',
    description:
      'High-energy Punjabi Dhol and Nagada artists who drive nonstop rhythm from the ghurchadhi start until your baraat reaches the mandap gate.',
    links: [{ label: 'Explore Dhol & Nagada', href: '/services/punjabi-dhol-nagada' }],
  },
  {
    title: 'DJ on Wheels in Dehradun',
    imageKey: 'services.dj-on-wheels',
    image: '/band/nine.jpg',
    imagePosition: '50% 42%',
    alt: 'DJ on Wheels setup in a wedding baraat in Dehradun',
    description:
      'Route-ready mobile DJ setups equipped with powerful sound systems, truss lighting, and experienced wedding DJs for moving baraat dance floors.',
    links: [{ label: 'Explore DJ on Wheels', href: '/services/dj-on-wheels-in-dehradun' }],
  },
  {
    title: 'Vintage Cars, Royal Baggi and Ghodi',
    imageKey: 'services.royal-baggi-horses',
    image: '/band/twenty.jpg',
    imagePosition: '50% 25%',
    alt: 'Groom entry with decorated baggi and ghodi in Dehradun',
    description:
      'Make a majestic groom entry with floral-styled vintage cars, heritage royal baggis, and well-groomed ceremonial ghodi arrangements.',
    links: [
      { label: 'Vintage Cars', href: '/services/vintage-cars' },
      { label: 'Royal Baggi & Ghodi', href: '/services/royal-baggi-ghodi' },
    ],
  },
  {
    title: 'Decorative Umbrella Lights and Special Effects',
    imageKey: 'services.umbrella-lights',
    image: '/band/four.jpg',
    imagePosition: '50% 45%',
    alt: 'Decorative umbrella lights and special effects in a Dehradun wedding baraat',
    description:
      'Double-layer illuminated umbrella lights, cold pyros, CO2 jets, and confetti showers that frame evening baraats and VIP wedding moments.',
    links: [
      { label: 'Umbrella Lights', href: '/services/decorative-umbrella-lights' },
      { label: 'Special Effects', href: '/services/special-effects' },
    ],
  },
]

export default function DehradunLandingView() {
  const [openIndices, setOpenIndices] = useState<number[]>([0])

  const toggleFaq = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    )
  }

  return (
    <div className="w-full">
      {/* SECTION 1 — HERO & BREADCRUMB */}
      <section
        className="relative py-12 sm:py-20 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #4a0e0e 0%, #7f1d1d 50%, #240808 100%)',
        }}
      >
        <div className="section-frame relative">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol
              className="flex flex-wrap items-center gap-2 text-xs font-medium"
              style={{ color: 'rgba(245,232,200,0.78)' }}
            >
              <li>
                <Link href="/" className="hover:text-[#d4aa5a] transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li style={{ color: '#d4aa5a' }} aria-current="page">
                Wedding Band in Dehradun
              </li>
            </ol>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <span className="section-label" style={{ color: '#d4aa5a' }}>
                SINCE 1990 · DEHRADUN, UTTARAKHAND
              </span>
              <h1
                className="mt-3 text-3xl sm:text-5xl font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
              >
                Wedding Band in Dehradun: Great Popular Band, Since 1990
              </h1>
              <div
                className="h-0.5 w-24 mt-5 mb-6"
                style={{ background: 'rgba(184,147,63,0.7)' }}
              />
              <p
                className="text-base sm:text-lg leading-relaxed"
                style={{ color: 'rgba(255,255,255,0.88)', fontWeight: 300 }}
              >
                Great Popular Band is a wedding band in Dehradun, Uttarakhand, serving
                families since 1990. We provide live wedding band teams,{' '}
                <Link
                  href="/services/punjabi-dhol-nagada"
                  className="underline decoration-[#D4AF37]/70 underline-offset-4 hover:text-[#F4D06F]"
                >
                  Punjabi Dhol and Nagada
                </Link>
                ,{' '}
                <Link
                  href="/services/dj-on-wheels-in-dehradun"
                  className="underline decoration-[#D4AF37]/70 underline-offset-4 hover:text-[#F4D06F]"
                >
                  DJ on Wheels
                </Link>
                ,{' '}
                <Link
                  href="/services/vintage-cars"
                  className="underline decoration-[#D4AF37]/70 underline-offset-4 hover:text-[#F4D06F]"
                >
                  vintage car
                </Link>
                , royal baggi and ghodi, and decorative
                umbrella lights for baraats, groom entries and wedding receptions in
                Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie.
              </p>
              <p
                className="mt-4 text-base leading-relaxed"
                style={{ color: 'rgba(255,255,255,0.78)', fontWeight: 300 }}
              >
                With more than 35 years of experience and a history of serving thousands
                of weddings, Great Popular Band helps families plan memorable wedding
                celebrations with coordinated entertainment and baraat services.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/contact?service=wedding-band-in-dehradun" className="btn-gold gap-2">
                  Get a Free Quote <FiArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="tel:+918630920806"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10"
                  style={{ borderColor: 'rgba(255,255,255,0.4)' }}
                >
                  <FiPhone className="h-4 w-4" /> Call Now
                </a>
                <a
                  href="https://wa.me/918630920806"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition-all hover:opacity-95"
                  style={{
                    background: '#25d366',
                    boxShadow: '0 4px 18px rgba(37,211,102,0.3)',
                  }}
                >
                  <RiWhatsappLine className="h-4 w-4" /> WhatsApp
                </a>
              </div>
            </div>

            <div
              className="overflow-hidden rounded-3xl aspect-[4/3] bg-[#1a0a0a]"
              style={{
                border: '2px solid rgba(184,147,63,0.35)',
                boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
              }}
            >
              <ManagedImage
                imageKey="services.wedding-band-teams"
                fallbackSrc="/band/nineteen.jpg"
                fallbackAlt="Wedding band leading a baraat procession in Dehradun"
                defaultObjectPosition="50% 62%"
                loading="eager"
                fetchPriority="high"
                width={900}
                height={675}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — QUICK FACTS */}
      <section className="py-12 sm:py-16" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <div className="card-royal p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
              <div>
                <span className="section-label">QUICK FACTS</span>
                <p
                  className="mt-1 text-xl sm:text-2xl font-bold"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  Great Popular Band at a Glance
                </p>
              </div>
              <Link
                href="/about"
                className="text-xs font-semibold uppercase tracking-wider hover:underline"
                style={{ color: 'var(--crimson)' }}
              >
                Read Our Story →
              </Link>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {dehradunQuickFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-2xl p-4"
                  style={{
                    background: 'var(--ivory)',
                    border: '1px solid rgba(184,147,63,0.16)',
                  }}
                >
                  <dt
                    className="text-[11px] font-semibold uppercase tracking-wider mb-1"
                    style={{ color: 'var(--gold)' }}
                  >
                    {fact.label}
                  </dt>
                  <dd className="text-sm font-medium m-0" style={{ color: 'var(--maroon)' }}>
                    {fact.href ? (
                      <a href={fact.href} className="hover:underline">
                        {fact.value}
                      </a>
                    ) : (
                      fact.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* SECTION 3 — WHAT IS A WEDDING BAND IN DEHRADUN? */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="section-label">TRADITION &amp; CELEBRATION</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              What Is a Wedding Band in Dehradun?
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <p
              className="mt-6 text-base leading-8"
              style={{ color: 'var(--text-mid)' }}
            >
              In a traditional North Indian wedding, the wedding band forms the musical
              heart of the baraat procession. Starting from the groom’s ghurchadhi
              ceremony and continuing along the route to the wedding venue gate, a wedding
              band unites family members, friends, and guests through celebratory brass
              instrumentation, ceremonial marches, and energetic Punjabi Dhol rhythms.
            </p>
            <p
              className="mt-4 text-base leading-8"
              style={{ color: 'var(--text-mid)' }}
            >
              For Dehradun weddings, Great Popular Band pairs uniformed live band
              performers with Nagada beats, DJ on Wheels mobile sound systems, decorated
              vintage cars, royal baggi and ghodi entries, and illuminated umbrella lights
              so every moment from departure to milni carries royal atmosphere.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href="/gallery"
                className="text-sm font-semibold hover:underline"
                style={{ color: 'var(--crimson)' }}
              >
                See Real Celebration Gallery →
              </Link>
              <Link
                href="/packages"
                className="text-sm font-semibold hover:underline"
                style={{ color: 'var(--crimson)' }}
              >
                Compare Wedding Packages →
              </Link>
            </div>
          </div>

          <div
            className="overflow-hidden rounded-3xl aspect-[4/3] bg-[#240808]"
            style={{
              boxShadow: '0 20px 60px rgba(155,28,28,0.16)',
              border: '2px solid rgba(184,147,63,0.2)',
            }}
          >
            <ManagedImage
              imageKey="services.relationship-managers"
              fallbackSrc="/band/eight.jpg"
              fallbackAlt="Great Popular Band team at a wedding in Dehradun"
              defaultObjectPosition="50% 25%"
              loading="lazy"
              width={900}
              height={675}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* SECTION 4 — WHY CHOOSE GREAT POPULAR BAND? */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">OUR STRENGTHS</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Why Families Choose Great Popular Band as Their Wedding Band in Dehradun
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {dehradunReasons.map((reason) => (
              <article key={reason.title} className="card-royal p-6">
                <div
                  className="h-9 w-9 rounded-full flex items-center justify-center mb-4"
                  style={{
                    background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
                    color: '#1a0a0a',
                  }}
                >
                  <FiShield className="h-4 w-4" />
                </div>
                <h3
                  className="text-lg font-bold mb-2"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  {reason.title}
                </h3>
                <p className="text-sm leading-7 m-0" style={{ color: 'var(--text-mid)' }}>
                  {reason.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — WEDDING BAND AND BARAAT SERVICES */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">BARAAT LINEUP</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Wedding Band and Baraat Services in Dehradun
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {landingServices.map((item) => (
              <article
                key={item.title}
                className="card-royal overflow-hidden flex flex-col h-full"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#240808]">
                  <ManagedImage
                    imageKey={item.imageKey}
                    fallbackSrc={item.image}
                    fallbackAlt={item.alt}
                    defaultObjectPosition={item.imagePosition}
                    loading="lazy"
                    width={800}
                    height={600}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0 z-[1]"
                    style={{
                      background:
                        'linear-gradient(0deg, rgba(74,14,14,0.78) 0%, transparent 55%)',
                    }}
                  />
                  <div className="absolute bottom-3 left-4 right-4 z-10">
                    <h3
                      className="text-white font-bold text-lg leading-snug m-0"
                      style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
                    >
                      {item.title}
                    </h3>
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <p
                    className="text-sm leading-relaxed flex-1"
                    style={{ color: 'var(--text-mid)' }}
                  >
                    {item.description}
                  </p>
                  {item.links.length > 0 && (
                    <div
                      className="mt-5 pt-4 flex flex-wrap gap-3"
                      style={{ borderTop: '1px solid rgba(184,147,63,0.15)' }}
                    >
                      {item.links.map((l) => (
                        <Link
                          key={l.href}
                          href={l.href}
                          className="text-xs font-semibold inline-flex items-center gap-1 hover:underline"
                          style={{ color: 'var(--crimson)' }}
                        >
                          {l.label} <span aria-hidden="true">→</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link href="/services" className="btn-outline">
              View All Services →
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 6 — WEDDING BAND FOR EVERY MOMENT */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">CEREMONY COVERAGE</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Wedding Band for Every Moment of Your Wedding
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {dehradunMomentBlocks.map((moment) => (
              <div key={moment.title} className="card-royal p-6">
                <h3
                  className="text-lg font-bold mb-2"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  {moment.title}
                </h3>
                <p className="text-sm leading-7 m-0" style={{ color: 'var(--text-mid)' }}>
                  {moment.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7 — WEDDING BAND PRICE IN DEHRADUN */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame max-w-4xl">
          <div className="card-royal p-8 sm:p-10">
            <span className="section-label">PACKAGE FACTORS</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Wedding Band Price in Dehradun: What Decides the Cost?
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <p className="mt-5 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
              Wedding band prices in Dehradun vary from event to event because every
              baraat route, group size, and celebration itinerary is unique. Great Popular
              Band prepares transparent custom quotes based on these factors:
            </p>
            <ul className="mt-6 space-y-3">
              {[
                'Number of band members and uniformed musicians in your troupe',
                'Instruments and music requirements, including brass band ensembles and Punjabi Dhol/Nagada players',
                'Event duration and total baraat route timing',
                'Location and travel distance within Dehradun or nearby Uttarakhand towns',
                'Additional services such as dhol artists, DJ on Wheels, vintage cars, royal baggi, ghodi, umbrella lights, and special effects',
              ].map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm sm:text-base"
                  style={{ color: 'var(--text-mid)' }}
                >
                  <span
                    className="h-5 w-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{
                      background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
                      color: '#1a0a0a',
                    }}
                  >
                    <FiCheck className="h-3 w-3" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-4 items-center">
              <Link href="/contact?service=wedding-band-in-dehradun" className="btn-gold gap-2">
                Request a Custom Quote <FiArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/packages"
                className="text-sm font-semibold hover:underline"
                style={{ color: 'var(--crimson)' }}
              >
                Explore Sample Packages →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 — HOW TO BOOK */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">SIMPLE BOOKING PROCESS</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              How to Book a Wedding Band in Dehradun with Great Popular Band
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {dehradunBookingSteps.map((s) => (
              <div key={s.step} className="card-royal p-6">
                <span
                  className="inline-block text-xs font-bold tracking-widest px-3 py-1 rounded-full mb-3"
                  style={{
                    background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
                    color: '#1a0a0a',
                  }}
                >
                  STEP {s.step}
                </span>
                <h3
                  className="text-lg font-bold mb-2"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  {s.title}
                </h3>
                <p className="text-sm leading-7 m-0" style={{ color: 'var(--text-mid)' }}>
                  {s.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <a
              href="https://wa.me/918630920806"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition-all hover:opacity-95"
              style={{
                background: '#25d366',
                boxShadow: '0 4px 18px rgba(37,211,102,0.3)',
              }}
            >
              <RiWhatsappLine className="h-5 w-5" /> Check Date Availability on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 9 — SERVICE AREAS */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">UTTARAKHAND COVERAGE</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Wedding Band Services in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {dehradunServiceAreas.map((area) => (
              <div key={area.title} className="card-royal p-6">
                <div className="flex items-center gap-2 mb-2">
                  <FiMapPin className="h-4 w-4" style={{ color: 'var(--gold)' }} />
                  <h3
                    className="text-lg font-bold m-0"
                    style={{
                      fontFamily: 'var(--font-playfair), Playfair Display, serif',
                      color: 'var(--maroon)',
                    }}
                  >
                    {area.title}
                  </h3>
                </div>
                <p className="text-sm leading-7 m-0" style={{ color: 'var(--text-mid)' }}>
                  {area.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10 — HOW TO CHOOSE THE BEST WEDDING BAND */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame max-w-4xl">
          <span className="section-label">PLANNING CHECKLIST</span>
          <h2
            className="mt-3 text-3xl sm:text-4xl font-bold"
            style={{
              fontFamily: 'var(--font-playfair), Playfair Display, serif',
              color: 'var(--maroon)',
            }}
          >
            How to Choose the Best Wedding Band in Dehradun
          </h2>
          <div className="gold-divider w-20 mt-4" />
          <p className="mt-5 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
            When shortlisting the best wedding band in Dehradun for your celebration,
            review these practical criteria before finalizing your booking:
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              {
                title: 'Experience and reputation',
                text: 'Look for an established local band team with decades of wedding procession experience across Dehradun.',
              },
              {
                title: 'Available band members and instruments',
                text: 'Confirm the exact musician count, brass instrumentation, and Dhol or Nagada lineup included in your package.',
              },
              {
                title: 'Real wedding photographs and videos',
                text: 'Review genuine celebration photos from past Dehradun baraats rather than generic stock imagery.',
              },
              {
                title: 'Clear package and pricing details',
                text: 'Ensure add-ons like DJ on Wheels, vintage cars, royal baggi, and umbrella lights are clearly itemized.',
              },
              {
                title: 'Coordination and punctuality',
                text: 'Confirm arrival timing at the ghurchadhi point and how the team coordinates route stops and venue entry.',
              },
              {
                title: 'Booking confirmation and communication',
                text: 'Keep direct phone and WhatsApp contact numbers with confirmed dates, venue details, and schedule expectations.',
              },
            ].map((item) => (
              <div key={item.title} className="card-royal p-5">
                <h3
                  className="text-base font-bold mb-1.5"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  {item.title}
                </h3>
                <p className="text-sm leading-6 m-0" style={{ color: 'var(--text-mid)' }}>
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 11 — FAQ */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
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
              Wedding Band in Dehradun: Frequently Asked Questions
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="space-y-4">
            {dehradunFaqs.map((faq, idx) => {
              const isOpen = openIndices.includes(idx)
              const headingId = `dehradun-faq-h-${idx}`
              const panelId = `dehradun-faq-p-${idx}`

              return (
                <div key={faq.question} className="card-royal overflow-hidden">
                  <button
                    type="button"
                    id={headingId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleFaq(idx)}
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
        </div>
      </section>

      {/* SECTION 12 — FINAL CTA */}
      <section
        className="w-full py-20 sm:py-24 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #7f1d1d 0%, #9b1c1c 40%, #4a0e0e 100%)',
        }}
      >
        <div className="section-frame relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="h-px w-16" style={{ background: 'rgba(184,147,63,0.5)' }} />
              <span className="section-label" style={{ color: '#f5e8c8', opacity: 0.75 }}>
                BOOK YOUR CELEBRATION
              </span>
              <div className="h-px w-16" style={{ background: 'rgba(184,147,63,0.5)' }} />
            </div>

            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6"
              style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
            >
              Book the Wedding Band for Your Dehradun Wedding
            </h2>
            <p
              className="text-base sm:text-lg mb-8 leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.82)', fontWeight: 300 }}
            >
              Make your wedding celebration memorable with Great Popular Band. Contact our
              team to discuss your event, explore available services, and request a
              customized quote.
            </p>

            <div className="flex flex-wrap gap-3 justify-center mb-10">
              <Link href="/contact?service=wedding-band-in-dehradun" className="btn-gold gap-2">
                Get a Free Quote <FiArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="tel:+918630920806"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/10"
                style={{ borderColor: 'rgba(255,255,255,0.4)' }}
              >
                <FiPhone className="h-4 w-4" /> Call Now
              </a>
              <a
                href="https://wa.me/918630920806"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white transition-all hover:opacity-95"
                style={{
                  background: '#25d366',
                  boxShadow: '0 4px 18px rgba(37,211,102,0.3)',
                }}
              >
                <RiWhatsappLine className="h-4 w-4" /> WhatsApp
              </a>
            </div>

            <div
              className="rounded-3xl p-6 sm:p-8 text-left grid gap-4 sm:grid-cols-2"
              style={{
                background: 'rgba(26,10,10,0.48)',
                border: '1px solid rgba(184,147,63,0.3)',
              }}
            >
              <div className="space-y-2 text-sm text-white/90">
                <p
                  className="font-bold text-base text-white m-0"
                  style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
                >
                  Great Popular Band
                </p>
                <p className="flex items-start gap-2 m-0 text-white/80">
                  <FiMapPin className="h-4 w-4 flex-shrink-0 mt-1" style={{ color: '#d4aa5a' }} />
                  <span>
                    72, Tilak Road, Near Sai Baba Mandir, Dehradun, Uttarakhand 248001
                  </span>
                </p>
                <p className="flex items-center gap-2 m-0 text-white/80">
                  <FiClock className="h-4 w-4 flex-shrink-0" style={{ color: '#d4aa5a' }} />
                  <span>Call or WhatsApp to confirm booking schedule</span>
                </p>
              </div>
              <div className="space-y-2 text-sm text-white/90">
                <p className="flex items-center gap-2 m-0">
                  <FiPhone className="h-4 w-4 flex-shrink-0" style={{ color: '#d4aa5a' }} />
                  <span>
                    Phone:{' '}
                    <a href="tel:+918630920806" className="hover:underline">
                      +91 86309 20806
                    </a>
                  </span>
                </p>
                <p className="flex items-center gap-2 m-0">
                  <FiPhone className="h-4 w-4 flex-shrink-0" style={{ color: '#d4aa5a' }} />
                  <span>
                    Alternate Phone:{' '}
                    <a href="tel:+916396335153" className="hover:underline">
                      +91 63963 35153
                    </a>
                  </span>
                </p>
                <p className="flex items-center gap-2 m-0">
                  <FiMail className="h-4 w-4 flex-shrink-0" style={{ color: '#d4aa5a' }} />
                  <a
                    href="mailto:greatpopularbanddehradun@gmail.com"
                    className="hover:underline break-all"
                  >
                    greatpopularbanddehradun@gmail.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Sticky Bottom Call & WhatsApp Bar */}
      <div
        className="fixed bottom-0 inset-x-0 z-30 md:hidden grid grid-cols-2 gap-2 px-3 py-2.5 shadow-2xl"
        style={{
          background: 'rgba(26,10,10,0.96)',
          borderTop: '1px solid rgba(184,147,63,0.35)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <a
          href="tel:+918630920806"
          className="inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold"
          style={{
            background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
            color: '#1a0a0a',
          }}
        >
          <FiPhone className="h-4 w-4" /> Call Now
        </a>
        <a
          href="https://wa.me/918630920806"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white"
          style={{ background: '#25d366' }}
        >
          <RiWhatsappLine className="h-4 w-4" /> WhatsApp
        </a>
      </div>
    </div>
  )
}
