'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import CTASection from '@/components/site/CTASection'

interface PackageData {
  name: string
  badge: string
  description: string
  features: string[]
  addOns: string[]
  highlight: boolean
}

const bandPackages: PackageData[] = [
  {
    name: 'Spark',
    badge: 'Starter',
    description:
      'Perfect for intimate baraat celebrations with essential dhol and lighting setup.',
    features: [
      '04 Punjabi Dhol',
      '08 Umbrella Lights – Double Layers',
      '01 Decorated Ghodi',
    ],
    addOns: [
      'Trendy # Banners',
      'Customized Groom Name Banners',
      'CO2 Gun with Confetti Shots',
      'Cold Pyro Shots',
      'Traditional Fireworks',
      'Safa – Fabric & Tying',
    ],
    highlight: false,
  },
  {
    name: 'Thunder',
    badge: 'Popular',
    description:
      'A complete band team package with vintage car or royal baggi for a grand entrance.',
    features: [
      '11 Men Band Team',
      '02 Punjabi Dhol',
      '08 Umbrella Lights – Double Layers',
      '01 Decorated Vintage Car or Decorated Baggi with Two Horses',
    ],
    addOns: [
      'Trendy # Banners',
      'Customized Groom Name Banners',
      'CO2 Gun with Confetti Shots',
      'Natural Flowers Decoration on Baggi',
      'Cold Pyro Shots',
      'Traditional Fireworks',
      'Safa – Fabric & Tying',
    ],
    highlight: true,
  },
  {
    name: 'Grand Fest',
    badge: 'Premium',
    description:
      'Grand scale baraat with a 21-men band team and dedicated relationship manager.',
    features: [
      '21 Men Band Team',
      '02 Punjabi Dhol',
      '10 Umbrella Lights – Double Layers',
      '01 Decorated Vintage Car or Decorated Baggi with Two Horses',
      'Dedicated Relationship Manager',
    ],
    addOns: [
      'Trendy # Banners',
      'Customized Groom Name Banners',
      'CO2 Gun with Confetti Shots',
      'Cold Pyro Shots',
      'Ghodi for Ghudchadhi',
      'Traditional Fireworks',
      'Safa – Fabric & Tying',
    ],
    highlight: false,
  },
]

const djPackages: PackageData[] = [
  {
    name: 'Essential',
    badge: 'Entry',
    description:
      'DJ on Wheels minitruck setup with dhol, lights and vintage car for a lively procession.',
    features: [
      'DJ on Wheels – Minitruck',
      '05 Punjabi Dhol',
      '10 Umbrella Lights – Double Layers',
      '04 Trendy # Banners',
      '01 Groom Name Banner',
      '01 CO2 Gun with Confetti Shots',
      '20 Cold Pyro Shots',
      '01 Decorated Vintage Car or Decorated Baggi with Two Horses',
      'Dedicated Relationship Managers',
    ],
    addOns: [
      'Trendy # Banners',
      'Customized Groom Name Banners',
      'CO2 Gun with Confetti Shots',
      'Cold Pyro Shots',
      'Traditional Fireworks',
      'Safa – Fabric & Tying',
    ],
    highlight: false,
  },
  {
    name: 'Elite',
    badge: 'Popular',
    description:
      'Platform DJ on Wheels with premium lights, pyro shots, and royal baggi entry.',
    features: [
      'DJ on Wheels – Platform',
      '05 Punjabi Dhol',
      '10 Umbrella Lights – Double Layers',
      '04 Trendy # Banners',
      '01 Groom Name Banner',
      '01 CO2 Gun with Confetti Shots',
      '20 Cold Pyro Shots',
      '01 Decorated Vintage Car or Decorated Baggi with Two Horses',
      'Dedicated Relationship Managers',
    ],
    addOns: [
      'Trendy # Banners',
      'Customized Groom Name Banners',
      'CO2 Gun with Confetti Shots',
      'Natural Flowers Decoration on Baggi',
      'Cold Pyro Shots',
      'Traditional Fireworks',
      'Safa – Fabric & Tying',
    ],
    highlight: true,
  },
  {
    name: 'Supreme',
    badge: 'Elite',
    description:
      'The ultimate baraat experience — everything included for a royal, unforgettable procession.',
    features: [
      'DJ on Wheels – Platform',
      'Cold Shower on DJ & Umbrella',
      'CO2 Jet on DJ',
      'CO2 Flame Gun on DJ',
      '10 Punjabi Dhol',
      '20 Umbrella Lights – Double Layers',
      '04 Trendy # Banners',
      '04 Customized Banners',
      '02 CO2 Gun with Confetti Shots (Unlimited)',
      'Cold Pyro Shots (Unlimited)',
      'Flower Shower (Unlimited)',
      'Sheesha on Wheels',
      '01 Decorated Vintage/Luxury Car or Decorated (Premium) Baggi with Two/Four Horses',
      'Dedicated Relationship Managers',
      'Female Anchor for Baraat Procession',
      'Safa – Fabric & Tying',
      'Bar on Wheels',
      'Female Foreign Dance Artists with Baraat',
      'Carnival Theme (Comic Characters)',
      'ATVs',
      'Itra Shower (Complete Baraat)',
    ],
    addOns: [
      'Multiple Vintage or Luxury Cars',
      'Groom Escort – Presidential Guards',
      'Red Carpet for Baraat',
      'Premium Baggi (Chariot) Choice',
      '11 / 21 / 31 Men Band Team',
      'Bouncer Team for Baraat Procession',
    ],
    highlight: false,
  },
]

const PHONES = ['8630920806', '6396335153']

function PackageCard({ pkg, i }: { pkg: PackageData; i: number }) {
  const [showAddOns, setShowAddOns] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: i * 0.1 }}
      className="relative flex flex-col rounded-2xl overflow-hidden"
      style={{
        border: pkg.highlight
          ? '2px solid var(--gold)'
          : '1px solid rgba(184,147,63,0.15)',
        background: pkg.highlight ? 'linear-gradient(160deg,#1a0a0a,#2a0e0e)' : 'white',
        boxShadow: pkg.highlight
          ? '0 16px 60px rgba(155,28,28,0.25)'
          : '0 6px 30px rgba(155,28,28,0.07)',
      }}
    >
      {pkg.highlight && (
        <div
          className="absolute top-0 inset-x-0 h-1"
          style={{ background: 'linear-gradient(90deg,#b8933f,#d4aa5a,#b8933f)' }}
        />
      )}
      <div className="p-7 flex flex-col flex-1">
        <span
          className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-4 w-fit"
          style={{
            background: pkg.highlight ? 'rgba(184,147,63,0.2)' : 'var(--crimson-light)',
            color: pkg.highlight ? 'var(--gold)' : 'var(--crimson)',
          }}
        >
          {pkg.badge}
        </span>

        <h3
          className="text-2xl font-bold mb-2"
          style={{
            fontFamily: 'var(--font-playfair), Playfair Display, serif',
            color: pkg.highlight ? '#f5e8c8' : 'var(--maroon)',
          }}
        >
          {pkg.name}
        </h3>

        <p
          className="text-sm leading-6 mb-5"
          style={{
            color: pkg.highlight ? 'rgba(255,255,255,0.55)' : 'var(--text-mid)',
            fontWeight: 300,
          }}
        >
          {pkg.description}
        </p>

        <ul className="space-y-2 mb-5">
          {pkg.features.map((f) => (
            <li
              key={f}
              className="flex items-start gap-2 text-sm"
              style={{
                color: pkg.highlight ? 'rgba(255,255,255,0.75)' : 'var(--text-mid)',
              }}
            >
              <span style={{ color: 'var(--gold)', marginTop: 2, flexShrink: 0 }}>✦</span>
              {f}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setShowAddOns((v) => !v)}
          className="text-xs font-semibold mb-4 text-left flex items-center gap-1 transition-opacity hover:opacity-70"
          style={{
            color: pkg.highlight ? '#d4aa5a' : 'var(--crimson)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <span>{showAddOns ? '▲' : '▼'}</span>
          {showAddOns ? 'Hide' : 'Show'} Add-Ons (Optional)
        </button>

        {showAddOns && (
          <ul className="space-y-1.5 mb-5 pl-1">
            {pkg.addOns.map((a) => (
              <li
                key={a}
                className="flex items-start gap-2 text-xs"
                style={{
                  color: pkg.highlight ? 'rgba(255,255,255,0.55)' : 'var(--text-mid)',
                }}
              >
                <span style={{ color: 'rgba(184,147,63,0.6)', flexShrink: 0 }}>○</span>
                {a}
              </li>
            ))}
            <li
              className="text-xs mt-2 italic"
              style={{
                color: pkg.highlight ? 'rgba(255,255,255,0.35)' : 'rgba(155,28,28,0.4)',
              }}
            >
              *Add-ons are optional and chargeable separately
            </li>
          </ul>
        )}

        <div className="flex-1" />

        <div className="flex flex-col gap-2 mt-2">
          {PHONES.map((phone) => (
            <a
              key={phone}
              href={`tel:+91${phone}`}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold transition-all hover:-translate-y-0.5"
              style={
                pkg.highlight
                  ? {
                      background: 'linear-gradient(135deg,#b8933f,#d4aa5a)',
                      color: '#1a0a0a',
                      boxShadow: '0 4px 20px rgba(184,147,63,0.4)',
                    }
                  : {
                      border: '2px solid var(--crimson)',
                      color: 'var(--crimson)',
                    }
              }
            >
              📞 {phone}
            </a>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

function SectionHeading({ label, title }: { label: string; title: string }) {
  return (
    <motion.div
      className="text-center mb-12"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <span className="section-label">{label}</span>
      <h2
        className="mt-3 text-3xl sm:text-4xl font-bold"
        style={{
          fontFamily: 'var(--font-playfair), Playfair Display, serif',
          color: 'var(--maroon)',
        }}
      >
        {title}
      </h2>
      <div
        className="h-0.5 w-24 mx-auto mt-5"
        style={{ background: 'rgba(184,147,63,0.5)' }}
      />
    </motion.div>
  )
}

export default function PackagesView() {
  return (
    <div className="w-full">
      <section
        className="relative py-20 sm:py-28 overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#9b1c1c,#4a0e0e)' }}
      >
        <div className="section-frame relative text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="section-label" style={{ color: 'rgba(245,232,200,0.7)' }}>
              Choose Your Package
            </span>
            <h1
              className="mt-4 text-4xl sm:text-5xl font-bold text-white"
              style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
            >
              Choose Your Perfect Wedding Package
            </h1>
            <div
              className="h-0.5 w-24 mx-auto mt-5 mb-6"
              style={{ background: 'rgba(184,147,63,0.6)' }}
            />
            <p
              className="text-lg max-w-2xl mx-auto"
              style={{ color: 'rgba(255,255,255,0.7)', fontWeight: 300 }}
            >
              From intimate celebrations to extravagant royal processions, we offer customized
              packages designed to match every wedding style and budget.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 sm:py-24" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame">
          <SectionHeading
            label="Band Team Packages"
            title="Band Team – Spark, Thunder & Grand Fest"
          />
          <div className="grid gap-8 lg:grid-cols-3">
            {bandPackages.map((pkg, i) => (
              <PackageCard key={pkg.name} pkg={pkg} i={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24" style={{ background: 'var(--ivory-dark)' }}>
        <div className="section-frame">
          <SectionHeading
            label="DJ on Wheels Packages"
            title="DJ on Wheels – Essential, Elite & Supreme"
          />
          <div className="grid gap-8 lg:grid-cols-3">
            {djPackages.map((pkg, i) => (
              <PackageCard key={pkg.name} pkg={pkg} i={i} />
            ))}
          </div>
        </div>
      </section>

      <p className="text-center pb-10 text-sm" style={{ color: 'var(--text-mid)' }}>
        All prices vary by location, guest count &amp; customizations.{' '}
        <Link href="/contact" style={{ color: 'var(--crimson)', fontWeight: 600 }}>
          Contact us
        </Link>{' '}
        for a tailored quote.
      </p>

      <CTASection />
    </div>
  )
}
