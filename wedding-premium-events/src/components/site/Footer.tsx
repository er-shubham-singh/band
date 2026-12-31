'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FiMail, FiPhone, FiMapPin, FiClock, FiCompass } from 'react-icons/fi'
import ManagedImage from './ManagedImage'
import { RiWhatsappLine } from 'react-icons/ri'

const links = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Packages', href: '/packages' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
]

export default function Footer() {
  const pathname = usePathname()
  const hasStickyMobileBar =
    pathname === '/wedding-band-in-dehradun' ||
    pathname === '/services/punjabi-dhol-nagada' ||
    pathname === '/services/dj-on-wheels-in-dehradun' ||
    pathname === '/services/vintage-cars' ||
    pathname === '/services/royal-baggi-ghodi' ||
    pathname === '/services/decorative-umbrella-lights' ||
    pathname === '/services/special-effects' ||
    pathname === '/services/relationship-managers'

  return (
    <footer
      className={hasStickyMobileBar ? 'pb-16 md:pb-0' : undefined}
      style={{
        background: 'linear-gradient(160deg,#1a0a0a 0%,#2a0e0e 100%)',
        color: 'rgba(255,255,255,0.85)',
      }}
    >
      <div className="section-frame pt-16 pb-10">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_0.9fr_1.2fr]">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div
                className="h-12 w-12 rounded-full overflow-hidden flex-shrink-0"
                style={{ background: 'linear-gradient(135deg,#9b1c1c,#7f1d1d)' }}
              >
                <ManagedImage
                  imageKey="global.footer.logo"
                  fallbackSrc="/image.png"
                  fallbackAlt="Great Popular Band logo"
                  loading="lazy"
                  width={48}
                  height={48}
                  sizes="48px"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div>
                <p
                  className="font-bold text-lg text-white"
                  style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
                >
                  Great Popular Band
                </p>
                <p
                  className="text-xs tracking-widest uppercase"
                  style={{ color: 'var(--gold)', opacity: 0.85 }}
                >
                  Premium Baraat Entertainment
                </p>
              </div>
            </div>
            <p
              className="text-sm leading-7"
              style={{ color: 'rgba(255,255,255,0.65)', maxWidth: 320 }}
            >
              Wedding band, Dhol and DJ on Wheels in Dehradun. From royal baraat processions
              to grand entries, we bring your celebration to life with tradition, energy and
              elegance.
            </p>
            <div className="flex items-center gap-3 mt-6">
              <a
                href="https://wa.me/918630920806"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp 8630920806"
                className="h-9 w-9 flex items-center justify-center rounded-full transition-all hover:bg-[#b8933f] hover:text-[#1a0a0a]"
                style={{
                  background: 'rgba(255,255,255,0.07)',
                  color: 'rgba(255,255,255,0.75)',
                  border: '1px solid rgba(255,255,255,0.12)',
                }}
              >
                <RiWhatsappLine className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <p
              className="text-xs font-semibold tracking-[0.22em] uppercase mb-5"
              style={{ color: 'var(--gold)' }}
            >
              Quick Links
            </p>
            <ul className="space-y-3">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm flex items-center gap-2 transition-colors text-white/65 hover:text-[#f5e8c8]"
                  >
                    <span style={{ color: 'var(--gold)', fontSize: '0.5rem' }}>✦</span>{' '}
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p
              className="text-xs font-semibold tracking-[0.22em] uppercase mb-5"
              style={{ color: 'var(--gold)' }}
            >
              Contact Us
            </p>

            <ul className="space-y-3.5">
              <li
                className="flex items-start gap-3 text-sm"
                style={{ color: 'rgba(255,255,255,0.78)' }}
              >
                <FiPhone
                  className="h-4 w-4 flex-shrink-0 mt-0.5"
                  style={{ color: 'var(--gold)' }}
                />
                <div>
                  <a href="tel:+918630920806" className="hover:underline">
                    +91 8630920806
                  </a>
                  <br />
                  <a href="tel:+916396335153" className="hover:underline">
                    +91 6396335153
                  </a>
                </div>
              </li>

              <li
                className="flex items-start gap-3 text-sm"
                style={{ color: 'rgba(255,255,255,0.78)' }}
              >
                <FiMail
                  className="h-4 w-4 flex-shrink-0 mt-0.5"
                  style={{ color: 'var(--gold)' }}
                />
                <a
                  href="mailto:greatpopularbanddehradun@gmail.com"
                  className="hover:underline break-all"
                >
                  greatpopularbanddehradun@gmail.com
                </a>
              </li>

              <li
                className="flex items-start gap-3 text-sm"
                style={{ color: 'rgba(255,255,255,0.78)' }}
              >
                <FiMapPin
                  className="h-4 w-4 flex-shrink-0 mt-0.5"
                  style={{ color: 'var(--gold)' }}
                />
                <span>
                  72, Tilak Road, Near Sai Baba Mandir, Dehradun, Uttarakhand 248001
                </span>
              </li>

              <li
                className="flex items-start gap-3 text-sm"
                style={{ color: 'rgba(255,255,255,0.78)' }}
              >
                <FiClock
                  className="h-4 w-4 flex-shrink-0 mt-0.5"
                  style={{ color: 'var(--gold)' }}
                />
                <span>Open 24 hours, 7 days a week</span>
              </li>

              <li
                className="flex items-start gap-3 text-sm"
                style={{ color: 'rgba(255,255,255,0.78)' }}
              >
                <FiCompass
                  className="h-4 w-4 flex-shrink-0 mt-0.5"
                  style={{ color: 'var(--gold)' }}
                />
                <span>
                  Service Areas: Dehradun, Rishikesh, Haridwar, Roorkee, Mussoorie
                </span>
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://wa.me/918630920806"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all"
                style={{
                  background: '#25d366',
                  color: 'white',
                  boxShadow: '0 4px 16px rgba(37,211,102,0.3)',
                }}
              >
                <RiWhatsappLine className="h-4 w-4" />
                WhatsApp 8630920806
              </a>

              <a
                href="https://wa.me/916396335153"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all"
                style={{
                  background: '#25d366',
                  color: 'white',
                  boxShadow: '0 4px 16px rgba(37,211,102,0.3)',
                }}
              >
                <RiWhatsappLine className="h-4 w-4" />
                WhatsApp 6396335153
              </a>
            </div>
          </div>
        </div>

        <hr style={{ borderColor: 'rgba(255,255,255,0.08)', margin: '3rem 0 1.5rem' }} />
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
          style={{ color: 'rgba(255,255,255,0.45)' }}
        >
          <p>© 2026 Great Popular Band. All rights reserved.</p>
          <p>✦ Designed for Grand Indian Baraat Celebrations ✦</p>
        </div>
      </div>
    </footer>
  )
}
