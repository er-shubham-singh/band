'use client'

import React from 'react'
import { motion } from 'framer-motion'
import CTASection from '@/components/site/CTASection'
import ManagedImage from '@/components/site/ManagedImage'

const fadeInUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65 } },
}

const ABOUT_STATS = [
  { value: '35+', label: 'Years of Excellence' },
  { value: '5000+', label: 'Successful Weddings' },
  { value: '50000+', label: 'Happy Guests' },
  { value: '100%', label: 'Customer Commitment' },
]

export default function AboutView() {
  return (
    <div className="w-full">
      {/* Hero */}
      <section
        className="relative py-20 sm:py-28 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #9b1c1c 0%, #7f1d1d 50%, #4a0e0e 100%)',
        }}
      >
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="pg" width="40" height="40" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="#f5e8c8" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#pg)" />
          </svg>
        </div>
        <div className="section-frame relative text-center">
          <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
            <span className="section-label" style={{ color: 'rgba(245,232,200,0.75)' }}>
              ABOUT US
            </span>
            <h1
              className="mt-4 text-3xl sm:text-5xl font-bold text-white leading-tight"
              style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
            >
              Wedding Band in Dehradun: A Legacy of Celebration Since 1990
            </h1>
            <div
              className="h-0.5 w-24 mx-auto mt-5 mb-6"
              style={{ background: 'rgba(184,147,63,0.6)' }}
            />
            <p
              className="text-base sm:text-lg max-w-2xl mx-auto leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.8)', fontWeight: 300 }}
            >
              Established in 1990, Great Popular Band is a trusted wedding band in Dehradun
              with over three decades of experience. From traditional royal baraats to
              modern wedding processions, we have served thousands of families with
              exceptional music, premium services and unforgettable experiences.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Who We Are */}
      <section className="py-16 sm:py-24" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame grid gap-14 lg:grid-cols-2 lg:items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <span className="section-label">WHO WE ARE</span>
            <h2
              className="mt-3 text-3xl sm:text-4xl font-bold"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              Great Popular Band: Best Wedding Band in Dehradun Since 1990
            </h2>
            <div className="gold-divider w-20 mt-4" />
            <p
              className="mt-6 text-base leading-8"
              style={{ color: 'var(--text-mid)', fontWeight: 300 }}
            >
              Great Popular Band began in 1990 with a passion for creating grand wedding
              celebrations. Over the years, we have grown into a premier entertainment
              partner in Dehradun, bringing energetic Punjabi Dhol, powerful wedding band
              teams, DJ on Wheels, vintage cars, royal baggis, horses and premium special
              effects to weddings across Uttarakhand.
            </p>
            <p
              className="mt-4 text-base leading-8"
              style={{ color: 'var(--text-mid)', fontWeight: 300 }}
            >
              Our commitment to quality, professionalism and innovation has made us one of
              the most trusted wedding entertainment providers in Dehradun, Rishikesh,
              Haridwar, Roorkee and Mussoorie. Whether it is a traditional baraat or a
              modern procession, we make every wedding a memorable celebration.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div
              className="overflow-hidden rounded-3xl aspect-[4/3] bg-[#240808]"
              style={{
                boxShadow: '0 20px 60px rgba(155,28,28,0.18)',
                border: '2px solid rgba(184,147,63,0.2)',
              }}
            >
              <ManagedImage
                imageKey="about.story.image"
                fallbackSrc="/band/one.jpg"
                fallbackAlt="Great Popular Band wedding team with dhol players and band members in Dehradun"
                defaultObjectPosition="50% 25%"
                loading="lazy"
                width={900}
                height={675}
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Strip */}
      <section
        className="py-16 sm:py-20"
        style={{ background: 'linear-gradient(135deg,#9b1c1c,#4a0e0e)' }}
      >
        <div className="section-frame grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center">
          {ABOUT_STATS.map((stat) => (
            <div key={stat.label}>
              <p
                className="text-3xl sm:text-4xl font-bold text-white"
                style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
              >
                {stat.value}
              </p>
              <div
                className="h-0.5 w-8 mx-auto my-2"
                style={{ background: 'rgba(184,147,63,0.5)' }}
              />
              <p
                className="text-xs uppercase tracking-widest"
                style={{ color: 'rgba(245,232,200,0.75)' }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <CTASection description="Contact our team today to discuss your dream celebration. We offer custom packages tailored to your vision and budget." />
    </div>
  )
}
