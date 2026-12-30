'use client'

import React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import Hero from '@/components/site/Hero'
import ServiceCard from '@/components/site/ServiceCard'
import GallerySlider from '@/components/site/GallerySlider'
import GoogleReviewsSection from '@/components/site/GoogleReviewsSection'
import TestimonialCard from '@/components/site/TestimonialCard'
import FAQSection from '@/components/site/FAQSection'
import CTASection from '@/components/site/CTASection'
import ManagedImage from '@/components/site/ManagedImage'
import type { PublicGoogleReviewsPayload } from '@/lib/googleReviewsTypes'
import services from '@/data/services'
import galleryItems from '@/data/gallery'
import testimonials from '@/data/testimonials'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65 } },
}

export default function HomeView({
  googleReviews,
}: {
  googleReviews?: PublicGoogleReviewsPayload | null
}) {
  return (
    <div className="w-full">
      <Hero />

      {/* Services */}
      <section className="w-full py-16 sm:py-24" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <motion.div
            className="text-center mb-14"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <span className="section-label">WEDDING BAND &amp; BARAAT SERVICES</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Wedding Band &amp; DJ on Wheels Services in Dehradun
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
            <p
              className="mt-5 text-lg max-w-2xl mx-auto"
              style={{ color: 'var(--text-mid)', fontWeight: 300 }}
            >
              Great Popular Band provides wedding band teams, Punjabi Dhol,{' '}
              <Link
                href="/services/dj-on-wheels-in-dehradun"
                className="underline decoration-[#b8933f]/70 underline-offset-4 font-medium hover:text-[#9b1c1c] transition-colors"
              >
                DJ on Wheels in Dehradun
              </Link>
              , vintage cars, royal baggis and umbrella lights for grand processions. Every
              service is designed to keep your baraat lively, grand and memorable.
            </p>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {services.slice(0, 6).map((service, i) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: i * 0.07 }}
              >
                <ServiceCard service={service} />
              </motion.div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/services" className="btn-outline">
              View All Services →
            </Link>
          </div>
        </div>
      </section>

      {/* Why Great Popular Band */}
      <section className="w-full py-16 sm:py-24" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
            >
              <span className="section-label">WHY GREAT POPULAR BAND?</span>
              <h2
                className="mt-3 text-3xl sm:text-4xl font-bold"
                style={{
                  fontFamily: 'var(--font-playfair), Playfair Display, serif',
                  color: 'var(--maroon)',
                }}
              >
                Trusted Wedding Band in Dehradun Since 1990
              </h2>
              <div className="gold-divider w-20 mt-4" />
              <p
                className="mt-6 text-lg leading-8"
                style={{ color: 'var(--text-mid)', fontWeight: 300 }}
              >
                Great Popular Band is a trusted{' '}
                <Link
                  href="/wedding-band-in-dehradun"
                  className="underline decoration-[#b8933f]/70 underline-offset-4 font-medium hover:text-[#9b1c1c] transition-colors"
                >
                  wedding band in Dehradun
                </Link>{' '}
                with over 35 years of experience. We have performed at thousands of weddings across
                Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie, carrying forward the
                tradition of music, joy and royal baraat processions.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  {
                    key: 'since-1990',
                    content: 'Serving since 1990 with over 35 years of experience',
                  },
                  {
                    key: 'baraat-lineup',
                    content:
                      'Premium wedding band teams, Dhol, DJ on Wheels and royal processions',
                  },
                  {
                    key: 'coordinators',
                    content: (
                      <>
                        <Link
                          href="/services/relationship-managers"
                          className="underline decoration-[#b8933f]/70 underline-offset-4 hover:text-[#9b1c1c] transition-colors"
                        >
                          Experienced event coordinators
                        </Link>{' '}
                        and custom packages
                      </>
                    ),
                  },
                  {
                    key: 'effects',
                    content:
                      'Modern sound, lighting and unforgettable special effects',
                  },
                  {
                    key: 'customer-focus',
                    content:
                      'On-time, professional service with 100% customer focus',
                  },
                ].map((item) => (
                  <li
                    key={item.key}
                    className="flex items-center gap-3 text-sm font-medium"
                    style={{ color: 'var(--text-mid)' }}
                  >
                    <span
                      className="h-5 w-5 rounded-full flex items-center justify-center flex-shrink-0 text-xs"
                      style={{
                        background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
                        color: '#1a0a0a',
                      }}
                    >
                      ✓
                    </span>
                    <span>{item.content}</span>
                  </li>
                ))}
              </ul>
              <Link href="/about" className="btn-gold mt-8 w-fit">
                Discover Our Story →
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative"
            >
              <div
                className="overflow-hidden rounded-3xl aspect-[4/3] bg-[#240808]"
                style={{
                  boxShadow: '0 20px 60px rgba(155,28,28,0.2)',
                  border: '2px solid rgba(184,147,63,0.2)',
                }}
              >
                <ManagedImage
                  imageKey="homepage.whyus.image"
                  fallbackSrc="/band/one.jpg"
                  fallbackAlt="Dhol players performing at a wedding baraat in Dehradun"
                  defaultObjectPosition="50% 25%"
                  loading="lazy"
                  width={900}
                  height={675}
                  className="w-full h-full object-cover"
                />
              </div>
              <div
                className="absolute -bottom-6 -left-6 rounded-2xl p-5 hidden sm:block"
                style={{
                  background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
                  boxShadow: '0 8px 30px rgba(184,147,63,0.4)',
                }}
              >
                <p
                  className="text-xl font-bold"
                  style={{
                    fontFamily: 'var(--font-playfair), Playfair Display, serif',
                    color: '#1a0a0a',
                  }}
                >
                  35+
                </p>
                <p className="text-xs font-semibold" style={{ color: 'rgba(26,10,10,0.75)' }}>
                  Years of
                  <br />
                  Excellence
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="w-full py-16 sm:py-24" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <motion.div
            className="text-center mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <span className="section-label">OUR GALLERY</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Memories From Our Wedding Celebrations
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </motion.div>
          <GallerySlider items={galleryItems.slice(0, 6)} />
          <div className="mt-10 text-center">
            <Link href="/gallery" className="btn-outline">
              View Full Gallery →
            </Link>
          </div>
        </div>
      </section>

      <GoogleReviewsSection initialData={googleReviews} />

      {/* Testimonials */}
      <section className="w-full py-16 sm:py-24" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <motion.div
            className="text-center mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <span className="section-label">CLIENT PRAISE</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Families Who Trusted Us
            </h2>
            <div className="gold-divider w-24 mx-auto mt-5" />
          </motion.div>
          <div className="grid gap-6 lg:grid-cols-3">
            {testimonials.slice(0, 3).map((item, i) => (
              <motion.div
                key={`${item.location}-${i}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <TestimonialCard testimonial={item} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <FAQSection />

      <CTASection />
    </div>
  )
}
