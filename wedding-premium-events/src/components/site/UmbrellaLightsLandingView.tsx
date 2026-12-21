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
  FiMoon,
  FiPhone,
  FiShield,
  FiSun,
} from 'react-icons/fi'
import { RiWhatsappLine } from 'react-icons/ri'
import ManagedImage from '@/components/site/ManagedImage'
import {
  umbrellaBookingSteps,
  umbrellaLightsFaqs,
  umbrellaMoments,
  umbrellaQuickFacts,
  umbrellaReasons,
  umbrellaServiceAreas,
  umbrellaServicesIncluded,
} from '@/data/umbrellaLightsDehradun'

export default function UmbrellaLightsLandingView() {
  const [openIndices, setOpenIndices] = useState<number[]>([0])

  const toggleFaq = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    )
  }

  return (
    <div className="w-full">
      {/* SECTION 1 — HERO AND INTRO + BREADCRUMB */}
      <section
        className="relative py-12 sm:py-20 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #4a0e0e 0%, #7f1d1d 50%, #240808 100%)',
        }}
      >
        <div className="section-frame relative">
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
              <li aria-hidden="true">&gt;</li>
              <li>
                <Link href="/services" className="hover:text-[#d4aa5a] transition-colors">
                  Services
                </Link>
              </li>
              <li aria-hidden="true">&gt;</li>
              <li style={{ color: '#d4aa5a' }} aria-current="page">
                Decorative Umbrella Lights
              </li>
            </ol>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <span className="section-label" style={{ color: '#d4aa5a' }}>
                CHATRI LIGHTS · EVENING BARAAT
              </span>
              <h1
                className="mt-3 text-3xl sm:text-5xl font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
              >
                Decorative Umbrella Lights for Wedding in Dehradun
              </h1>
              <div
                className="h-0.5 w-24 mt-5 mb-6"
                style={{ background: 'rgba(184,147,63,0.7)' }}
              />
              <p
                className="text-base sm:text-lg leading-relaxed"
                style={{ color: 'rgba(255,255,255,0.88)', fontWeight: 300 }}
              >
                Great Popular Band provides double-layer decorative umbrella lights for
                wedding baraats in Dehradun. The lights make the procession shine through
                every step, with dramatic lighting design, an evening procession glow and a
                premium visual impact. We serve Dehradun, Rishikesh, Haridwar, Roorkee and
                Mussoorie.
              </p>
              <p
                className="mt-4 text-base leading-relaxed"
                style={{ color: 'rgba(255,255,255,0.78)', fontWeight: 300 }}
              >
                With over 35 years of experience and 5000+ weddings, we know how to light a
                baraat so it looks grand in person, in photos and in videos. You can book the
                umbrella lights alone or together with a wedding band, Punjabi dhol, DJ on
                wheels, baggi and ghodi. Call or WhatsApp us to check availability for your
                wedding date.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/contact?service=decorative-umbrella-lights"
                  aria-label="Book decorative umbrella lights in Dehradun"
                  className="btn-gold gap-2"
                >
                  Book Umbrella Lights <FiArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="tel:+918630920806"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10"
                  style={{ borderColor: 'rgba(255,255,255,0.4)' }}
                >
                  <FiPhone className="h-4 w-4" /> Call 86309 20806
                </a>
                <a
                  href="https://wa.me/918630920806"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition-all hover:brightness-110"
                  style={{ background: '#25d366' }}
                >
                  <RiWhatsappLine className="h-4 w-4" /> WhatsApp Us
                </a>
              </div>
            </div>

            <div
              className="relative overflow-hidden rounded-3xl aspect-[4/3] bg-[#240808]"
              style={{
                boxShadow: '0 24px 64px rgba(0,0,0,0.42)',
                border: '2px solid rgba(184,147,63,0.45)',
              }}
            >
              <ManagedImage
                imageKey="gallery.band.11"
                fallbackSrc="/band/eleven.jpg"
                fallbackAlt="Decorative double-layer umbrella lights in a wedding baraat in Dehradun"
                defaultObjectPosition="50% 30%"
                loading="eager"
                fetchPriority="high"
                width={900}
                height={675}
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(0deg, rgba(36,8,8,0.68) 0%, transparent 45%)',
                }}
              />
              <div
                className="absolute bottom-4 left-4 right-4 rounded-xl px-4 py-3 text-xs sm:text-sm text-white flex flex-wrap items-center justify-between gap-2"
                style={{
                  background: 'rgba(26,10,10,0.82)',
                  border: '1px solid rgba(212,170,90,0.35)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <span className="font-semibold" style={{ color: '#f5e8c8' }}>
                  Since 1990 · Dehradun, Uttarakhand
                </span>
                <span style={{ color: '#d4aa5a' }}>5000+ Weddings · Open 24/7</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — QUICK FACTS BOX */}
      <section className="py-12 sm:py-14" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <div
            className="card-royal p-6 sm:p-8"
            style={{ border: '1px solid rgba(184,147,63,0.32)' }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
              <div>
                <span className="section-label">QUICK FACTS</span>
                <p
                  className="mt-1 text-xl sm:text-2xl font-bold m-0"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  Decorative Umbrella Lights at a Glance
                </p>
              </div>
              <Link
                href="/packages"
                className="text-xs font-semibold underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c] w-fit"
                style={{ color: 'var(--crimson)' }}
              >
                Explore wedding packages →
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {umbrellaQuickFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-xl p-4"
                  style={{
                    background: 'var(--ivory)',
                    border: '1px solid rgba(184,147,63,0.18)',
                  }}
                >
                  <p
                    className="text-[11px] font-bold uppercase tracking-wider m-0"
                    style={{ color: 'var(--gold)' }}
                  >
                    {fact.label}
                  </p>
                  <p
                    className="mt-1.5 text-sm font-medium leading-snug m-0"
                    style={{ color: 'var(--maroon)' }}
                  >
                    {fact.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — WHAT ARE DECORATIVE UMBRELLA LIGHTS? */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="section-label">GLOWING PROCESSION CANOPY</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              What Are Decorative Umbrella Lights in a Wedding Baraat?
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <p className="mt-6 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
              <Link
                href="/services/decorative-umbrella-lights"
                className="underline decoration-[#b8933f]/70 underline-offset-4 font-semibold hover:text-[#9b1c1c]"
              >
                Decorative umbrella lights
              </Link>
              , often called{' '}
              <strong className="font-semibold text-[#4a0e0e]">chatri lights</strong>, are
              lit decorative umbrellas used in a wedding procession. They are arranged around
              or above the baraat to create a glowing canopy of light. A double-layer design
              adds more depth and a richer look, especially after sunset.
            </p>
            <p className="mt-4 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
              Together with the band, dhol and groom entry,{' '}
              <Link
                href="/services/decorative-umbrella-lights"
                className="underline decoration-[#b8933f]/70 underline-offset-4 font-medium hover:text-[#9b1c1c]"
              >
                baraat lights
              </Link>{' '}
              give the procession a royal, festive and photo-ready look. See evening baraat
              lighting in our{' '}
              <Link
                href="/gallery"
                className="underline decoration-[#b8933f]/70 underline-offset-4 font-medium hover:text-[#9b1c1c]"
              >
                wedding gallery
              </Link>
              .
            </p>
          </div>

          <div
            className="overflow-hidden rounded-3xl aspect-[4/3] bg-[#240808]"
            style={{
              boxShadow: '0 20px 60px rgba(155,28,28,0.16)',
              border: '2px solid rgba(184,147,63,0.2)',
            }}
          >
            <ManagedImage
              imageKey="gallery.band.35"
              fallbackSrc="/band/thirty-five.jpg"
              fallbackAlt="Evening wedding procession lit by decorative umbrella lights in Uttarakhand"
              defaultObjectPosition="50% 35%"
              loading="lazy"
              width={900}
              height={675}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* SECTION 4 — WHY CHOOSE GREAT POPULAR BAND */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">WHY GREAT POPULAR BAND</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Why Families Choose Great Popular Band for Umbrella Lights in Dehradun
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {umbrellaReasons.map((reason) => (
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

          <div className="mt-10 text-center">
            <Link href="/about" className="btn-outline">
              Discover Our Story Since 1990 →
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 5 — WHAT YOU GET */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">WHAT IS INCLUDED</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Our Decorative Umbrella Light Services for Weddings in Dehradun
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {umbrellaServicesIncluded.map((item) => (
              <article key={item.title} className="card-royal p-7 flex flex-col">
                <div
                  className="h-10 w-10 rounded-full flex items-center justify-center mb-4"
                  style={{
                    background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
                    color: '#1a0a0a',
                  }}
                >
                  <FiSun className="h-5 w-5" />
                </div>
                <h3
                  className="text-xl font-bold mb-2.5"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  {item.title}
                </h3>
                <p className="text-sm leading-7 m-0" style={{ color: 'var(--text-mid)' }}>
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 — WHEN TO USE IT */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="section-label">WEDDING MOMENTS</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Where Can You Use Umbrella Lights in a Wedding?
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {umbrellaMoments.map((moment) => (
                <div
                  key={moment.title}
                  className="card-royal p-5"
                  style={{ background: 'var(--ivory)' }}
                >
                  <p
                    className="text-base font-bold m-0 mb-2"
                    style={{
                      fontFamily: 'var(--font-playfair), Playfair Display, serif',
                      color: 'var(--maroon)',
                    }}
                  >
                    {moment.title}
                  </p>
                  <p className="text-sm leading-6 m-0" style={{ color: 'var(--text-mid)' }}>
                    {moment.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="overflow-hidden rounded-3xl aspect-[4/3] bg-[#240808]"
            style={{
              boxShadow: '0 20px 60px rgba(155,28,28,0.18)',
              border: '2px solid rgba(184,147,63,0.2)',
            }}
          >
            <ManagedImage
              imageKey="gallery.band.18"
              fallbackSrc="/band/eighteen.jpg"
              fallbackAlt="Groom entry framed by umbrella lights with band and dhol"
              defaultObjectPosition="50% 35%"
              loading="lazy"
              width={900}
              height={675}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* SECTION 7 — DAY VS NIGHT */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame max-w-4xl">
          <div className="card-royal p-8 sm:p-10">
            <div className="flex items-center gap-2.5 mb-2">
              <FiMoon className="h-5 w-5" style={{ color: 'var(--crimson)' }} />
              <span className="section-label">TIMING &amp; LIGHTING IMPACT</span>
            </div>
            <h2
              className="mt-1 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              When Do Umbrella Lights Look Best in a Baraat?
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <p className="mt-5 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
              Umbrella lights look best after sunset, when their glow stands out against the
              darker sky. If your baraat starts in daylight, plan the timing so the
              procession reaches the entry point after dusk, or use the lights for the final
              stretch and the venue arrival. Share your baraat start time with our team and
              we can suggest how to plan the lights for the best effect.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 8 — COMBINE WITH OTHER SERVICES */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame grid gap-12 lg:grid-cols-2 lg:items-center">
          <div
            className="overflow-hidden rounded-3xl aspect-[4/3] bg-[#240808] order-2 lg:order-1"
            style={{
              boxShadow: '0 20px 60px rgba(155,28,28,0.16)',
              border: '2px solid rgba(184,147,63,0.2)',
            }}
          >
            <ManagedImage
              imageKey="services.umbrella-lights"
              fallbackSrc="/band/four.jpg"
              fallbackAlt="Close view of decorative umbrella lights for a wedding procession"
              defaultObjectPosition="50% 45%"
              loading="lazy"
              width={900}
              height={675}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="order-1 lg:order-2">
            <span className="section-label">COMPLETE BARAAT PACKAGES</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Combine Umbrella Lights With a Wedding Band, Dhol and Royal Entry
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <ul className="mt-6 space-y-3 text-sm sm:text-base" style={{ color: 'var(--text-mid)' }}>
              <li className="flex items-start gap-3">
                <span style={{ color: 'var(--gold)' }}>✦</span>
                <span>
                  A{' '}
                  <Link
                    href="/wedding-band-in-dehradun"
                    className="font-semibold underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c]"
                  >
                    wedding band
                  </Link>{' '}
                  to lead the procession
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span style={{ color: 'var(--gold)' }}>✦</span>
                <span>
                  <Link
                    href="/services/punjabi-dhol-nagada"
                    className="font-semibold underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c]"
                  >
                    Punjabi Dhol and Nagada
                  </Link>{' '}
                  for the live baraat beat
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span style={{ color: 'var(--gold)' }}>✦</span>
                <span>
                  <Link
                    href="/services/dj-on-wheels-in-dehradun"
                    className="font-semibold underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c]"
                  >
                    DJ on Wheels
                  </Link>{' '}
                  for the moving party
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span style={{ color: 'var(--gold)' }}>✦</span>
                <span>
                  <Link
                    href="/services/vintage-cars"
                    className="font-semibold underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c]"
                  >
                    Vintage cars
                  </Link>{' '}
                  for a classic arrival
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span style={{ color: 'var(--gold)' }}>✦</span>
                <span>
                  <Link
                    href="/services/royal-baggi-ghodi"
                    className="font-semibold underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c]"
                  >
                    Royal baggi and ghodi
                  </Link>{' '}
                  for a traditional entry
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span style={{ color: 'var(--gold)' }}>✦</span>
                <span>
                  <Link
                    href="/services/special-effects"
                    className="font-semibold underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c]"
                  >
                    Special effects
                  </Link>{' '}
                  such as confetti, cold pyros and flower showers
                </span>
              </li>
            </ul>
            <div className="mt-7">
              <Link href="/services" className="btn-outline">
                View All Services →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9 — PRICE */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <div className="card-royal p-8 sm:p-10 max-w-4xl mx-auto">
            <span className="section-label">CUSTOM PRICING</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Umbrella Light Price for Wedding in Dehradun: What Decides the Cost?
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <p className="mt-5 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
              The price of decorative umbrella lights for a wedding in Dehradun depends on
              the following:
            </p>
            <ul className="mt-4 space-y-2.5">
              {[
                'Number of umbrellas and the size of the setup',
                'Design and colour theme',
                'Duration of use and length of the baraat route',
                'Wedding date and season (peak dates need earlier booking)',
                'Add-ons such as a band, dhol, DJ on wheels, baggi or special effects',
                'Distance from Dehradun for weddings in Rishikesh, Haridwar, Roorkee or Mussoorie',
              ].map((factor) => (
                <li
                  key={factor}
                  className="flex items-start gap-3 text-sm sm:text-base"
                  style={{ color: 'var(--text-mid)' }}
                >
                  <span
                    className="h-5 w-5 rounded-full flex items-center justify-center flex-shrink-0 text-xs mt-1"
                    style={{
                      background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
                      color: '#1a0a0a',
                    }}
                  >
                    <FiCheck className="h-3 w-3" />
                  </span>
                  {factor}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
              Great Popular Band offers custom packages for different budgets. Share your
              date, venue and baraat plan on WhatsApp or call us for a clear quote.
            </p>
            <div className="mt-7">
              <Link
                href="/contact?service=decorative-umbrella-lights"
                className="btn-gold gap-2"
              >
                Get a Custom Quote →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10 — HOW TO BOOK */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">SIMPLE 4-STEP BOOKING</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              How to Book Decorative Umbrella Lights in Dehradun
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {umbrellaBookingSteps.map((step) => (
              <div key={step.step} className="card-royal p-6 flex flex-col">
                <span
                  className="text-3xl font-bold mb-3"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--gold)',
                  }}
                >
                  {step.step}
                </span>
                <p
                  className="text-lg font-bold mb-2 m-0"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  {step.title}
                </p>
                <p className="text-sm leading-6 m-0" style={{ color: 'var(--text-mid)' }}>
                  {step.step === '04' ? (
                    <>
                      Our{' '}
                      <Link
                        href="/services/relationship-managers"
                        className="underline decoration-[#b8933f]/70 underline-offset-4 font-medium hover:text-[#9b1c1c]"
                      >
                        relationship manager
                      </Link>{' '}
                      coordinates the timing and details until the wedding day.
                    </>
                  ) : (
                    step.description
                  )}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <a
              href="https://wa.me/918630920806"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition-all hover:brightness-110 shadow-md"
              style={{ background: '#25d366' }}
            >
              <RiWhatsappLine className="h-4 w-4" /> Check Availability on WhatsApp →
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 11 — SERVICE AREAS */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">WHERE WE SERVE</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Umbrella Lights for Wedding in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {umbrellaServiceAreas.map((area) => (
              <article key={area.title} className="card-royal p-6">
                <div className="flex items-center gap-2.5 mb-3">
                  <FiMapPin className="h-5 w-5" style={{ color: 'var(--gold)' }} />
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
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 12 — HOW TO CHOOSE */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame max-w-4xl">
          <span className="section-label">BOOKING CHECKLIST</span>
          <h2
            className="mt-3 text-3xl sm:text-4xl font-bold"
            style={{
              fontFamily: 'var(--font-playfair), Playfair Display, serif',
              color: 'var(--maroon)',
            }}
          >
            How to Choose Umbrella Lights for Your Baraat
          </h2>
          <div className="gold-divider w-20 mt-4" />
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {[
              {
                label: 'Real photos and videos',
                text: 'Ask for photos and night-time videos of the exact setup at past weddings.',
              },
              {
                label: 'Design',
                text: 'Check the number of layers, the colours and whether the design fits your theme.',
              },
              {
                label: 'Quality and safety',
                text: 'Check that the lights and wiring are safe, and that the umbrellas are stable and well handled.',
              },
              {
                label: 'What is included',
                text: 'Confirm the number of umbrellas, the duration and the travel charges.',
              },
              {
                label: 'Timing',
                text: 'Confirm the start time and how the lights match the band, dhol and groom entry.',
              },
              {
                label: 'Backup plan',
                text: 'Ask what happens if a light fails during the procession.',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl p-5"
                style={{
                  background: 'var(--ivory)',
                  border: '1px solid rgba(184,147,63,0.2)',
                }}
              >
                <p className="text-sm font-bold mb-1 m-0" style={{ color: 'var(--maroon)' }}>
                  {item.label}
                </p>
                <p className="text-sm leading-6 m-0" style={{ color: 'var(--text-mid)' }}>
                  {item.text}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
            Great Popular Band has 35+ years of experience and 5000+ weddings providing{' '}
            <Link
              href="/services/decorative-umbrella-lights"
              className="underline decoration-[#b8933f]/70 underline-offset-4 font-medium hover:text-[#9b1c1c]"
            >
              chatri lights for baraat
            </Link>{' '}
            celebrations across Uttarakhand.
          </p>
        </div>
      </section>

      {/* SECTION 13 — FAQS */}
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
              Decorative Umbrella Lights for Wedding in Dehradun: Frequently Asked Questions
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="space-y-4">
            {umbrellaLightsFaqs.map((faq, idx) => {
              const isOpen = openIndices.includes(idx)
              const headingId = `umbrella-faq-h-${idx}`
              const panelId = `umbrella-faq-p-${idx}`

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

      {/* SECTION 14 — FINAL CTA */}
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
              Light Up Your Dehradun Baraat With Decorative Umbrella Lights
            </h2>
            <p
              className="text-base sm:text-lg mb-8 leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.82)', fontWeight: 300 }}
            >
              Tell us your date, venue and baraat plan. We will check availability and share a
              custom quote for your umbrella lights, band, dhol and royal entry setup.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/contact?service=decorative-umbrella-lights"
                className="btn-gold text-base px-8 py-4 shadow-lg"
              >
                Request a Quote →
              </Link>
              <a
                href="tel:+918630920806"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 px-8 py-4 text-base font-semibold text-white transition-all hover:bg-white/10"
                style={{ borderColor: 'rgba(255,255,255,0.4)' }}
              >
                <FiPhone className="h-4 w-4" /> Call 86309 20806
              </a>
              <a
                href="https://wa.me/918630920806"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-semibold text-white transition-all hover:brightness-110"
                style={{ background: '#25d366' }}
              >
                <RiWhatsappLine className="h-4 w-4" /> WhatsApp 8630920806
              </a>
            </div>
          </div>

          <div
            className="mt-12 max-w-3xl mx-auto rounded-2xl p-6 sm:p-8 text-sm"
            style={{
              background: 'rgba(26,10,10,0.55)',
              border: '1px solid rgba(212,170,90,0.28)',
              color: 'rgba(255,255,255,0.86)',
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p
                  className="text-base font-bold m-0 mb-2"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: '#f5e8c8',
                  }}
                >
                  Great Popular Band
                </p>
                <p className="flex items-start gap-2 m-0">
                  <FiMapPin className="h-4 w-4 mt-1 flex-shrink-0" style={{ color: '#d4aa5a' }} />
                  <span>
                    72, Tilak Road, Near Sai Baba Mandir, Dehradun, Uttarakhand 248001.
                  </span>
                </p>
                <p className="flex items-center gap-2 mt-2 m-0">
                  <FiClock className="h-4 w-4 flex-shrink-0" style={{ color: '#d4aa5a' }} />
                  <span>Open 24 hours, 7 days a week.</span>
                </p>
              </div>
              <div className="space-y-2">
                <p className="flex items-center gap-2 m-0">
                  <FiPhone className="h-4 w-4 flex-shrink-0" style={{ color: '#d4aa5a' }} />
                  <span>
                    Phone:{' '}
                    <a href="tel:+918630920806" className="hover:underline font-medium">
                      +91 86309 20806
                    </a>
                    .
                  </span>
                </p>
                <p className="flex items-center gap-2 m-0">
                  <FiMail className="h-4 w-4 flex-shrink-0" style={{ color: '#d4aa5a' }} />
                  <span>
                    Email:{' '}
                    <a
                      href="mailto:greatpopularbanddehradun@gmail.com"
                      className="hover:underline break-all"
                    >
                      greatpopularbanddehradun@gmail.com
                    </a>
                    .
                  </span>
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
