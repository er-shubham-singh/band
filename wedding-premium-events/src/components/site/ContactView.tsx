'use client'

import React, { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { FiPhone, FiMail, FiMapPin, FiSend } from 'react-icons/fi'
import { RiWhatsappLine } from 'react-icons/ri'
import services from '@/data/services'

function ContactFormCard() {
  const searchParams = useSearchParams()
  const serviceParam = searchParams.get('service') || ''

  const [form, setForm] = useState({
    name: '',
    mobile: '',
    service: '',
    eventFrom: '',
    eventTo: '',
    venue: '',
    message: '',
  })
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!serviceParam) return
    const normalized = serviceParam.trim().toLowerCase()
    const matched = services.find(
      (s) =>
        s.slug.toLowerCase() === normalized ||
        s.title.toLowerCase() === normalized
    )
    if (matched) {
      setForm((prev) => ({ ...prev, service: matched.slug }))
    }
  }, [serviceParam])

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      const selectedServiceTitle =
        services.find((s) => s.slug === form.service)?.title || form.service
      const res = await fetch('https://formspree.io/f/mbdedwye', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...form,
          service: selectedServiceTitle || 'General Inquiry',
        }),
      })
      if (res.ok) {
        setSent(true)
        setForm({
          name: '',
          mobile: '',
          service: '',
          eventFrom: '',
          eventTo: '',
          venue: '',
          message: '',
        })
      } else {
        setError('Unable to send inquiry. Please try again later.')
      }
    } catch {
      setError('Unable to send inquiry. Please check your connection and try again.')
    }
  }

  return sent ? (
    <div className="card-royal p-10 text-center">
      <div className="text-5xl mb-4">🎊</div>
      <h3
        className="text-2xl font-bold mb-3"
        style={{
          fontFamily: 'var(--font-playfair), Playfair Display, serif',
          color: 'var(--maroon)',
        }}
      >
        Thank You!
      </h3>
      <p style={{ color: 'var(--text-mid)' }}>
        We&apos;ve received your inquiry and will reach out within 24 hours to discuss
        your celebration.
      </p>
    </div>
  ) : (
    <form onSubmit={handleSubmit} className="card-royal p-8 space-y-5">
      <h3
        className="text-xl font-bold mb-2"
        style={{
          fontFamily: 'var(--font-playfair), Playfair Display, serif',
          color: 'var(--maroon)',
        }}
      >
        Send an Inquiry
      </h3>
      {error && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
          {error}
        </p>
      )}
      {[
        {
          name: 'name' as const,
          label: 'Your Name',
          type: 'text',
          placeholder: 'Rahul & Priya',
        },
        {
          name: 'mobile' as const,
          label: 'Mobile Number',
          type: 'tel',
          placeholder: '+91 98765 43210',
        },
      ].map((field) => (
        <div key={field.name}>
          <label
            className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: 'var(--gold)' }}
          >
            {field.label}
          </label>
          <input
            type={field.type}
            name={field.name}
            placeholder={field.placeholder}
            value={form[field.name]}
            onChange={handleChange}
            required
            className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-[#b8933f]"
            style={{
              border: '1px solid rgba(184,147,63,0.2)',
              background: 'var(--ivory)',
              color: 'var(--text-dark)',
            }}
          />
        </div>
      ))}

      <div>
        <label
          htmlFor="contact-service-select"
          className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
          style={{ color: 'var(--gold)' }}
        >
          Service Interested In
        </label>
        <select
          id="contact-service-select"
          name="service"
          value={form.service}
          onChange={handleChange}
          className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-[#b8933f]"
          style={{
            border: '1px solid rgba(184,147,63,0.2)',
            background: 'var(--ivory)',
            color: 'var(--text-dark)',
          }}
        >
          <option value="">Select a service (optional)</option>
          {services.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.title}
            </option>
          ))}
        </select>
      </div>

      {[
        {
          name: 'eventFrom' as const,
          label: 'Event Date From',
          type: 'date',
          placeholder: '',
        },
        {
          name: 'eventTo' as const,
          label: 'Event Date To',
          type: 'date',
          placeholder: '',
        },
        {
          name: 'venue' as const,
          label: 'Event Venue',
          type: 'text',
          placeholder: 'Venue name or city',
        },
      ].map((field) => (
        <div key={field.name}>
          <label
            className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: 'var(--gold)' }}
          >
            {field.label}
          </label>
          <input
            type={field.type}
            name={field.name}
            placeholder={field.placeholder}
            value={form[field.name]}
            onChange={handleChange}
            required
            className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-[#b8933f]"
            style={{
              border: '1px solid rgba(184,147,63,0.2)',
              background: 'var(--ivory)',
              color: 'var(--text-dark)',
            }}
          />
        </div>
      ))}

      <div>
        <label
          className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
          style={{ color: 'var(--gold)' }}
        >
          Message
        </label>
        <textarea
          name="message"
          rows={4}
          placeholder="Tell us about your wedding date, venue, and vision..."
          value={form.message}
          onChange={handleChange}
          className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all resize-none focus:border-[#b8933f]"
          style={{
            border: '1px solid rgba(184,147,63,0.2)',
            background: 'var(--ivory)',
            color: 'var(--text-dark)',
          }}
        />
      </div>
      <button type="submit" className="btn-gold w-full gap-2 text-base">
        <FiSend className="h-4 w-4" /> Send Inquiry
      </button>
    </form>
  )
}

export default function ContactView() {
  return (
    <div className="w-full">
      <section
        className="relative py-20 sm:py-28"
        style={{ background: 'linear-gradient(135deg,#9b1c1c,#4a0e0e)' }}
      >
        <div className="section-frame text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="section-label" style={{ color: 'rgba(245,232,200,0.7)' }}>
              Get In Touch
            </span>
            <h1
              className="mt-4 text-4xl sm:text-5xl font-bold text-white"
              style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
            >
              Contact Us
            </h1>
            <div
              className="h-0.5 w-24 mx-auto mt-5 mb-6"
              style={{ background: 'rgba(184,147,63,0.6)' }}
            />
            <p
              className="text-lg max-w-xl mx-auto"
              style={{ color: 'rgba(255,255,255,0.7)', fontWeight: 300 }}
            >
              Let&apos;s discuss your wedding vision. Our team responds within 24 hours.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 sm:py-24" style={{ background: 'var(--ivory)' }}>
        <div className="section-frame grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="section-label">Reach Us</span>
            <h2
              className="mt-3 text-2xl sm:text-3xl font-bold mb-6"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                color: 'var(--maroon)',
              }}
            >
              We&apos;re Here for Your Celebration
            </h2>
            <div className="space-y-5">
              {[
                {
                  icon: FiPhone,
                  label: 'Call Us',
                  val: '+91 8630920806',
                  href: 'tel:+918630920806',
                },
                {
                  icon: FiPhone,
                  label: 'Call Us',
                  val: '+91 6396335153',
                  href: 'tel:+916396335153',
                },
                {
                  icon: RiWhatsappLine,
                  label: 'WhatsApp',
                  val: '+91 8630920806',
                  href: 'https://wa.me/918630920806',
                },
                {
                  icon: RiWhatsappLine,
                  label: 'WhatsApp',
                  val: '+91 6396335153',
                  href: 'https://wa.me/916396335153',
                },
                {
                  icon: FiMail,
                  label: 'Email',
                  val: 'greatpopularbanddehradun@gmail.com',
                  href: 'mailto:greatpopularbanddehradun@gmail.com',
                },
                {
                  icon: FiMapPin,
                  label: 'Address & Service Areas',
                  val: '72, Tilak Road, Near Sai Baba Mandir, Dehradun, Uttarakhand 248001 — Serving Dehradun, Rishikesh, Haridwar, Roorkee & Mussoorie',
                  href: null,
                },
              ].map(({ icon: Icon, label, val, href }, idx) => (
                <div key={`${label}-${idx}`} className="flex items-start gap-4 card-royal p-5">
                  <div
                    className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'var(--crimson-light)',
                      color: 'var(--crimson)',
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p
                      className="text-xs font-semibold uppercase tracking-wider mb-0.5"
                      style={{ color: 'var(--gold)' }}
                    >
                      {label}
                    </p>
                    {href ? (
                      <a
                        href={href}
                        className="text-sm font-medium hover:underline"
                        style={{ color: 'var(--maroon)' }}
                      >
                        {val}
                      </a>
                    ) : (
                      <p className="text-sm font-medium" style={{ color: 'var(--maroon)' }}>
                        {val}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <Suspense
              fallback={
                <div className="card-royal p-8 text-sm text-slate-500">
                  Loading inquiry form...
                </div>
              }
            >
              <ContactFormCard />
            </Suspense>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
