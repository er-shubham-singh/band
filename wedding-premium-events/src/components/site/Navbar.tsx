'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FiMenu, FiX, FiPhone } from 'react-icons/fi'
import ManagedImage from './ManagedImage'

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Packages', href: '/packages' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const isNavActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <>
      <header
        className="sticky top-0 z-30 transition-all duration-500"
        style={{
          background: scrolled ? 'rgba(253,248,241,0.97)' : 'rgba(253,248,241,0.88)',
          backdropFilter: 'blur(20px)',
          borderBottom: scrolled
            ? '1px solid rgba(184,147,63,0.2)'
            : '1px solid transparent',
          boxShadow: scrolled ? '0 4px 30px rgba(155,28,28,0.06)' : 'none',
        }}
      >
        <div className="section-frame flex items-center justify-between py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div
              className="relative h-11 w-11 flex items-center justify-center rounded-full overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #9b1c1c, #7f1d1d)',
                boxShadow: '0 4px 14px rgba(155,28,28,0.3)',
              }}
            >
              <ManagedImage
                imageKey="global.navbar.logo"
                fallbackSrc="/image.png"
                fallbackAlt="Great Popular Band logo"
                width={48}
                height={48}
                sizes="48px"
                priority
                className="h-full w-full object-cover"
              />
            </div>
            <div className="hidden sm:block">
              <p
                className="text-xs tracking-[0.22em] uppercase font-semibold"
                style={{ color: 'var(--gold)' }}
              >
                Great Popular
              </p>
              <p
                className="text-sm font-semibold"
                style={{
                  color: 'var(--text-dark)',
                  fontFamily: 'var(--font-playfair), Playfair Display, serif',
                }}
              >
                Band
              </p>
            </div>
            <div className="sm:hidden">
              <p
                className="text-base font-bold"
                style={{
                  color: 'var(--maroon)',
                  fontFamily: 'var(--font-playfair), Playfair Display, serif',
                }}
              >
                Great Popular Band
              </p>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = isNavActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    active
                      ? 'text-white shadow-md'
                      : 'text-slate-700 hover:text-[#9b1c1c]'
                  }`}
                  style={
                    active
                      ? {
                          background: 'linear-gradient(135deg, #9b1c1c, #7f1d1d)',
                          boxShadow: '0 3px 12px rgba(155,28,28,0.25)',
                        }
                      : undefined
                  }
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="tel:+918630920806"
              className="hidden lg:inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all"
              style={{
                background: 'var(--gold-light)',
                color: 'var(--gold)',
                border: '1px solid rgba(184,147,63,0.25)',
              }}
            >
              <FiPhone className="h-4 w-4" />
              +91 86309 20806
            </a>
            {/* Mobile & Tablet hamburger */}
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="lg:hidden h-10 w-10 flex items-center justify-center rounded-full transition-all"
              style={{
                background: 'var(--crimson)',
                color: 'white',
                boxShadow: '0 3px 12px rgba(155,28,28,0.3)',
              }}
              aria-label="Open menu"
            >
              <FiMenu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet overlay */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-all duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{ background: 'rgba(26,10,10,0.55)', backdropFilter: 'blur(4px)' }}
        onClick={() => setOpen(false)}
      />

      {/* Mobile & Tablet drawer — slides in from RIGHT */}
      <div
        aria-hidden={!open}
        className={`fixed inset-y-0 right-0 z-50 w-72 lg:hidden flex flex-col transition-transform duration-300 ease-in-out ${
          open ? 'translate-x-0 visible' : 'translate-x-full invisible pointer-events-none'
        }`}
        style={{
          background: 'linear-gradient(160deg, #fdf8f1 0%, #fef9f0 100%)',
          borderLeft: '1px solid rgba(184,147,63,0.2)',
          boxShadow: '-8px 0 40px rgba(155,28,28,0.15)',
        }}
      >
        {/* Drawer header */}
        <div
          className="flex items-center justify-between px-6 py-5"
          style={{ borderBottom: '1px solid rgba(184,147,63,0.15)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="h-8 w-8 rounded-full flex items-center justify-center overflow-hidden"
              style={{ background: 'linear-gradient(135deg,#9b1c1c,#7f1d1d)' }}
            >
              <ManagedImage
                imageKey="global.navbar.mobileLogo"
                fallbackSrc="/logo.jpeg"
                fallbackAlt="Great Popular Band logo"
                className="h-full w-full object-cover"
              />
            </div>
            <span
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
                fontWeight: 600,
                color: 'var(--maroon)',
                fontSize: '0.95rem',
              }}
            >
              Great Popular Band
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="h-9 w-9 flex items-center justify-center rounded-full transition-all"
            style={{ background: 'var(--crimson-light)', color: 'var(--crimson)' }}
            aria-label="Close menu"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex flex-col gap-1 px-4 py-6 flex-1" aria-label="Mobile navigation">
          {navItems.map((item, i) => {
            const active = isNavActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active ? 'text-white' : 'text-slate-700 hover:text-[#9b1c1c]'
                }`}
                style={{
                  transitionDelay: open ? `${i * 40}ms` : '0ms',
                  ...(active
                    ? {
                        background: 'linear-gradient(135deg, #9b1c1c, #7f1d1d)',
                        boxShadow: '0 3px 14px rgba(155,28,28,0.22)',
                      }
                    : { background: 'transparent' }),
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ background: 'var(--gold)', opacity: 0.7 }}
                />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Drawer footer */}
        <div
          className="px-6 py-5"
          style={{ borderTop: '1px solid rgba(184,147,63,0.15)' }}
        >
          <a
            href="tel:+918630920806"
            className="w-full flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition-all"
            style={{
              background: 'var(--crimson)',
              color: 'white',
              boxShadow: '0 4px 16px rgba(155,28,28,0.3)',
            }}
          >
            <FiPhone className="h-4 w-4" />
            +91 86309 20806
          </a>
          <p
            className="mt-3 text-center text-xs"
            style={{ color: 'var(--gold)', letterSpacing: '0.15em' }}
          >
            ✦ Available 24/7 for your celebration ✦
          </p>
        </div>
      </div>
    </>
  )
}
