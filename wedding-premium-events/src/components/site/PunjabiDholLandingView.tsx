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
  FiMusic,
  FiPhone,
  FiShield,
} from 'react-icons/fi'
import { RiWhatsappLine } from 'react-icons/ri'
import ManagedImage from '@/components/site/ManagedImage'
import {
  dholBookingSteps,
  dholFaqs,
  dholQuickFacts,
  dholReasons,
  dholServiceAreas,
  dholServicesHighlights,
  dholWeddingMoments,
} from '@/data/punjabiDholDehradun'

export default function PunjabiDholLandingView() {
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
                Punjabi Dhol &amp; Nagada
              </li>
            </ol>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <span className="section-label" style={{ color: '#d4aa5a' }}>
                PUNJABI DHOL &amp; NAGADA · DEHRADUN
              </span>
              <h1
                className="mt-3 text-3xl sm:text-5xl font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
              >
                Punjabi Dhol &amp; Nagada in Dehradun for Your Wedding Baraat
              </h1>
              <div
                className="h-0.5 w-24 mt-5 mb-6"
                style={{ background: 'rgba(184,147,63,0.7)' }}
              />
              <p
                className="text-base sm:text-lg leading-relaxed"
                style={{ color: 'rgba(255,255,255,0.88)', fontWeight: 300 }}
              >
                Great Popular Band provides Punjabi Dhol and Nagada players in Dehradun for
                wedding baraats, groom entries and wedding processions. Our high-energy
                dhol artists keep your baraat dancing from start to finish, with rhythmic
                beats and a strong cultural celebration feel. We serve Dehradun,
                Rishikesh, Haridwar, Roorkee and Mussoorie.
              </p>
              <p
                className="mt-4 text-base leading-relaxed"
                style={{ color: 'rgba(255,255,255,0.78)', fontWeight: 300 }}
              >
                For over 35 years, our team has played at weddings across Uttarakhand. We
                have completed 5000+ weddings, and we know how to build the energy of a
                baraat and keep it going until the groom reaches the venue. Call or
                WhatsApp us to check dhol availability for your wedding date.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/contact?service=punjabi-dhol-nagada"
                  aria-label="Book dhol players for your wedding baraat"
                  className="btn-gold gap-2"
                >
                  Book Dhol for Your Baraat <FiArrowRight className="h-4 w-4" />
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
                  className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition-all hover:opacity-95"
                  style={{
                    background: '#25d366',
                    boxShadow: '0 4px 18px rgba(37,211,102,0.3)',
                  }}
                >
                  <RiWhatsappLine className="h-4 w-4" /> WhatsApp Us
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
                imageKey="services.punjabi-dhol"
                fallbackSrc="/band/one.jpg"
                fallbackAlt="Punjabi dhol players performing at a baraat in Dehradun"
                defaultObjectPosition="50% 25%"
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

      {/* SECTION 2 — QUICK FACTS BOX */}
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
                  Punjabi Dhol &amp; Nagada at a Glance
                </p>
              </div>
              <Link
                href="/about"
                className="text-xs font-semibold uppercase tracking-wider hover:underline"
                style={{ color: 'var(--crimson)' }}
              >
                About Great Popular Band →
              </Link>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {dholQuickFacts.map((fact) => (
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
                    {fact.label === 'Phone and WhatsApp' ? (
                      <span>
                        <a href="tel:+918630920806" className="hover:underline">
                          +91 86309 20806
                        </a>
                        ,{' '}
                        <a href="tel:+916396335153" className="hover:underline">
                          +91 63963 35153
                        </a>
                      </span>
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

      {/* SECTION 3 — WHAT ARE PUNJABI DHOL AND NAGADA? */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="section-label">CULTURAL RHYTHM</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              What Are Punjabi Dhol and Nagada?
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <p className="mt-6 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
              The dhol is a large two-sided drum played with sticks. It is known for its
              loud, powerful rhythm and is a core part of Punjabi and North Indian wedding
              celebrations.
            </p>
            <p className="mt-4 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
              The nagada is a traditional drum that adds depth and a ceremonial feel to
              processions. When dhol and nagada are played together in a baraat, the sound
              carries over the crowd, gets guests dancing and tells everyone that the groom
              is arriving.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href="/gallery"
                className="text-sm font-semibold hover:underline"
                style={{ color: 'var(--crimson)' }}
              >
                Explore Baraat Gallery →
              </Link>
              <Link
                href="/packages"
                className="text-sm font-semibold hover:underline"
                style={{ color: 'var(--crimson)' }}
              >
                View Wedding Packages →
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
              imageKey="gallery.band.6"
              fallbackSrc="/band/six.jpg"
              fallbackAlt="Dhol and nagada team leading a wedding procession"
              defaultObjectPosition="50% 45%"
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
            <span className="section-label">WHY GREAT POPULAR BAND</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Why Families Choose Great Popular Band for Punjabi Dhol in Dehradun
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {dholReasons.map((item) => (
              <article key={item.title} className="card-royal p-6">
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

      {/* SECTION 5 — OUR DHOL AND NAGADA SERVICES */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">DHOL &amp; NAGADA HIGHLIGHTS</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Our Dhol and Nagada Services for Weddings in Dehradun
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {dholServicesHighlights.map((srv) => (
              <article key={srv.title} className="card-royal p-6">
                <div
                  className="h-9 w-9 rounded-full flex items-center justify-center mb-4"
                  style={{
                    background: 'var(--crimson-light)',
                    color: 'var(--crimson)',
                  }}
                >
                  <FiMusic className="h-4 w-4" />
                </div>
                <h3
                  className="text-lg font-bold mb-2"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  {srv.title}
                </h3>
                <p className="text-sm leading-7 m-0" style={{ color: 'var(--text-mid)' }}>
                  {srv.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 — WHERE DHOL FITS IN YOUR WEDDING */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="section-label">PROCESSION MOMENTS</span>
              <h2
                className="mt-3 text-3xl sm:text-4xl font-bold"
                style={{
                  fontFamily: 'var(--font-playfair), Playfair Display, serif',
                  color: 'var(--maroon)',
                }}
              >
                Where Can You Use Dhol and Nagada in a Wedding?
              </h2>
              <div className="gold-divider w-20 mt-4" />
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {dholWeddingMoments.map((m) => (
                  <div key={m.title} className="card-royal p-5">
                    <h3
                      className="text-base font-bold mb-1.5"
                      style={{
                        fontFamily: 'var(--font-playfair), Playfair Display, serif',
                        color: 'var(--maroon)',
                      }}
                    >
                      {m.title}
                    </h3>
                    <p className="text-sm leading-6 m-0" style={{ color: 'var(--text-mid)' }}>
                      {m.description}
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
                imageKey="services.royal-baggi-horses"
                fallbackSrc="/band/twenty.jpg"
                fallbackAlt="Dhol player with groom entry and baggi in Dehradun"
                defaultObjectPosition="50% 25%"
                loading="lazy"
                width={900}
                height={675}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — COMBINE WITH OTHER SERVICES */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame grid gap-12 lg:grid-cols-2 lg:items-center">
          <div
            className="overflow-hidden rounded-3xl aspect-[4/3] bg-[#240808] order-2 lg:order-1"
            style={{
              boxShadow: '0 20px 60px rgba(155,28,28,0.16)',
              border: '2px solid rgba(184,147,63,0.2)',
            }}
          >
            <ManagedImage
              imageKey="services.relationship-managers"
              fallbackSrc="/band/eight.jpg"
              fallbackAlt="Great Popular Band dhol team at a wedding in Uttarakhand"
              defaultObjectPosition="50% 25%"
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
              Combine Dhol With a Wedding Band, DJ on Wheels and Royal Entry
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <p className="mt-5 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
              Many families book{' '}
              <Link
                href="/services/punjabi-dhol-nagada"
                className="underline decoration-[#b8933f]/70 underline-offset-4 font-medium hover:text-[#9b1c1c]"
              >
                dhol and nagada for baraat
              </Link>{' '}
              together with other baraat services. We can build a custom package that
              includes:
            </p>
            <ul className="mt-5 space-y-3 text-sm sm:text-base" style={{ color: 'var(--text-mid)' }}>
              <li className="flex items-start gap-3">
                <span style={{ color: 'var(--gold)' }}>✦</span>
                <span>
                  A{' '}
                  <Link
                    href="/wedding-band-in-dehradun"
                    className="font-semibold underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c]"
                  >
                    wedding band in Dehradun
                  </Link>{' '}
                  for traditional and energetic wedding music.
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
                  for a mobile sound and light setup.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span style={{ color: 'var(--gold)' }}>✦</span>
                <span>
                  <Link
                    href="/services/vintage-cars"
                    className="font-semibold underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c]"
                  >
                    Vintage car
                  </Link>
                  ,{' '}
                  <Link
                    href="/services/royal-baggi-ghodi"
                    className="font-semibold underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c]"
                  >
                    royal baggi and ghodi
                  </Link>{' '}
                  for the groom’s entry.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span style={{ color: 'var(--gold)' }}>✦</span>
                <span>
                  <Link
                    href="/services/decorative-umbrella-lights"
                    className="font-semibold underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c]"
                  >
                    Decorative umbrella lights
                  </Link>{' '}
                  for the evening procession.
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
                  such as confetti, cold pyros and flower showers.
                </span>
              </li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/services" className="btn-outline">
                Explore All Services →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 — PRICE */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame max-w-4xl">
          <div className="card-royal p-8 sm:p-10">
            <span className="section-label">CUSTOM PRICING</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Dhol and Nagada Price in Dehradun: What Decides the Cost?
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <p className="mt-5 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
              The price of a dhol team for a wedding in Dehradun depends on the following:
            </p>
            <ul className="mt-5 space-y-3">
              {[
                'Number of dhol and nagada players.',
                'Duration of the performance and length of the baraat route.',
                'Wedding date and season (peak dates need earlier booking).',
                'Add-ons such as a band, DJ on Wheels, baggi or special effects.',
                'Distance from Dehradun for weddings in Rishikesh, Haridwar, Roorkee or Mussoorie.',
              ].map((line) => (
                <li
                  key={line}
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
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
              Great Popular Band offers custom packages for different budgets. Share your
              date, venue and baraat plan on WhatsApp or call us for a clear quote.
            </p>
            <div className="mt-7 flex flex-wrap gap-4 items-center">
              <Link href="/contact?service=punjabi-dhol-nagada" className="btn-gold gap-2">
                Get a Custom Quote <FiArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/packages"
                className="text-sm font-semibold hover:underline"
                style={{ color: 'var(--crimson)' }}
              >
                See Sample Packages →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9 — HOW TO BOOK */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">EASY BOOKING STEPS</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              How to Book Punjabi Dhol and Nagada in Dehradun
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {dholBookingSteps.map((s) => (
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
                  {s.step === '04' ? (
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
                    s.description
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
              className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition-all hover:opacity-95"
              style={{
                background: '#25d366',
                boxShadow: '0 4px 18px rgba(37,211,102,0.3)',
              }}
            >
              <RiWhatsappLine className="h-5 w-5" /> Check Dhol Availability on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 10 — SERVICE AREAS */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-label">UTTARAKHAND SERVICE AREAS</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Dhol and Nagada Services in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {dholServiceAreas.map((area) => (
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

      {/* SECTION 11 — HOW TO CHOOSE THE RIGHT DHOL PLAYERS */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame max-w-4xl">
          <span className="section-label">BOOKING GUIDE</span>
          <h2
            className="mt-3 text-3xl sm:text-4xl font-bold"
            style={{
              fontFamily: 'var(--font-playfair), Playfair Display, serif',
              color: 'var(--maroon)',
            }}
          >
            How to Choose the Right Dhol Players for Your Baraat
          </h2>
          <div className="gold-divider w-20 mt-4" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              {
                title: 'Experience',
                text: 'How many years the team has played at baraats.',
              },
              {
                title: 'Team size',
                text: 'How many dhol and nagada players will come and for how long.',
              },
              {
                title: 'Video proof',
                text: 'A real video of a past baraat, so customers can hear and see the energy.',
              },
              {
                title: 'Clear quote',
                text: 'What is included in the price, the hours and the travel charges.',
              },
              {
                title: 'Coordination',
                text: 'Whether someone manages the timing on the wedding day.',
              },
              {
                title: 'Flexibility',
                text: 'Whether they can combine with a band, DJ and baggi if needed.',
              },
            ].map((item) => (
              <div key={item.title} className="card-royal p-5">
                <p
                  className="text-base font-bold mb-1 m-0"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: 'var(--maroon)',
                  }}
                >
                  {item.title}
                </p>
                <p className="text-sm leading-6 m-0" style={{ color: 'var(--text-mid)' }}>
                  {item.text}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-base leading-8" style={{ color: 'var(--text-mid)' }}>
            Great Popular Band has 35+ years of experience and 5000+ weddings as a trusted{' '}
            <Link
              href="/services/punjabi-dhol-nagada"
              className="underline decoration-[#b8933f]/70 underline-offset-4 font-medium hover:text-[#9b1c1c]"
            >
              Punjabi dhol in Dehradun
            </Link>{' '}
            team.
          </p>
        </div>
      </section>

      {/* SECTION 12 — FAQs */}
      <section className="py-16 sm:py-20" style={{ background: 'var(--ivory-dark)' }}>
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
              Punjabi Dhol &amp; Nagada in Dehradun: Frequently Asked Questions
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </div>

          <div className="space-y-4">
            {dholFaqs.map((faq, idx) => {
              const isOpen = openIndices.includes(idx)
              const headingId = `dhol-faq-h-${idx}`
              const panelId = `dhol-faq-p-${idx}`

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

      {/* SECTION 13 — FINAL CTA */}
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
              Book Punjabi Dhol and Nagada for Your Baraat
            </h2>
            <p
              className="text-base sm:text-lg mb-8 leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.82)', fontWeight: 300 }}
            >
              Tell us your date, venue and baraat plan. We will check availability and share
              a custom quote for your dhol, band, DJ on Wheels and royal entry setup.
            </p>

            <div className="flex flex-wrap gap-3 justify-center mb-10">
              <Link href="/contact?service=punjabi-dhol-nagada" className="btn-gold gap-2">
                Request a Quote <FiArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="tel:+918630920806"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/10"
                style={{ borderColor: 'rgba(255,255,255,0.4)' }}
              >
                <FiPhone className="h-4 w-4" /> Call 86309 20806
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
                <RiWhatsappLine className="h-4 w-4" /> WhatsApp 8630920806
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
                    72, Tilak Road, Near Sai Baba Mandir, Dehradun, Uttarakhand 248001.
                  </span>
                </p>
                <p className="flex items-center gap-2 m-0 text-white/80">
                  <FiClock className="h-4 w-4 flex-shrink-0" style={{ color: '#d4aa5a' }} />
                  <span>Open 24 hours, 7 days a week.</span>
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
                  <FiMail className="h-4 w-4 flex-shrink-0" style={{ color: '#d4aa5a' }} />
                  <span>
                    Email:{' '}
                    <a
                      href="mailto:greatpopularbanddehradun@gmail.com"
                      className="hover:underline break-all"
                    >
                      greatpopularbanddehradun@gmail.com
                    </a>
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
