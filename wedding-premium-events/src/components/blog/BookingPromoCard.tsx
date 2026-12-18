import React from 'react'
import Link from 'next/link'
import { FiArrowRight, FiPhone } from 'react-icons/fi'
import { RiWhatsappLine } from 'react-icons/ri'

export default function BookingPromoCard() {
  return (
    <div
      className="rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #7f1d1d 0%, #9b1c1c 45%, #4a0e0e 100%)',
        boxShadow: '0 20px 50px rgba(155,28,28,0.2)',
      }}
    >
      <div className="relative z-10 max-w-2xl">
        <span className="section-label" style={{ color: '#f5e8c8' }}>
          Plan Your Royal Baraat
        </span>
        <h3
          className="mt-2 text-2xl sm:text-3xl font-bold text-white"
          style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
        >
          Ready to Book Great Popular Band for Your Wedding?
        </h3>
        <p className="mt-3 text-sm sm:text-base leading-7 text-white/80">
          From 21-men brass bands and Punjabi Dhol to DJ on Wheels, vintage cars, and
          royal baggis — get a custom wedding procession package tailored to your venue.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/contact" className="btn-gold gap-2">
            Book &amp; Enquire <FiArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
          >
            View Packages
          </Link>
          <a
            href="tel:+918630920806"
            className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
          >
            <FiPhone className="h-4 w-4" /> +91 86309 20806
          </a>
          <a
            href="https://wa.me/918630920806"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white"
            style={{ background: '#25d366' }}
          >
            <RiWhatsappLine className="h-4 w-4" /> WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}
