'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FiArrowRight, FiPhone } from 'react-icons/fi'
import ManagedImage from './ManagedImage'

interface HeroSlideItem {
  imageKey: string
  image: string
  alt: string
  heading: string
  body: string
  buttonText: string
  buttonLink: string
  isPrimaryH1?: boolean
  showCallBtn?: boolean
}

const sliderItems: HeroSlideItem[] = [
  {
    imageKey: 'homepage.hero.slide1',
    image: '/band/eight.jpg',
    alt: 'Best wedding band in Dehradun performing at a royal wedding baraat by Great Popular Band',
    heading: 'Best Wedding Band in Dehradun',
    body: 'Make your baraat unforgettable with Dehradun’s trusted wedding band, Punjabi Dhol and royal entry setups.',
    buttonText: 'Book Your Baraat',
    buttonLink: '/contact',
    isPrimaryH1: true,
    showCallBtn: true,
  },
  {
    imageKey: 'homepage.hero.slide5',
    image: '/band/seven.jpg',
    alt: 'Decorated vintage car for a groom wedding entry in Dehradun',
    heading: 'Vintage Car Style',
    body: 'Arrive in timeless style with beautifully decorated vintage and luxury cars crafted to elevate your wedding procession to cinematic heights.',
    buttonText: 'See Car Arrivals',
    buttonLink: '/vintage-car-for-wedding-in-dehradun',
  },
  {
    imageKey: 'homepage.hero.slide4',
    image: '/band/nine.jpg',
    alt: 'DJ on Wheels setup in a Dehradun wedding baraat',
    heading: 'DJ on Wheels in Dehradun',
    body: 'A mobile DJ setup with powerful sound and lights that turns your baraat into a moving dance floor.',
    buttonText: 'Explore DJ on Wheels',
    buttonLink: '/dj-on-wheels-in-dehradun',
  },
  {
    imageKey: 'homepage.hero.slide3',
    image: '/band/one.jpg',
    alt: 'Punjabi Dhol players performing in a baraat',
    heading: 'Punjabi Dhol & Nagada',
    body: 'Live dhol beats and nagada rhythms that bring real baraat energy from the first step to the venue gate.',
    buttonText: 'Meet Our Dhol Team',
    buttonLink: '/punjabi-dhol-nagada-in-dehradun',
  },
  {
    imageKey: 'homepage.hero.slide2',
    image: '/band/five.jpg',
    alt: 'Decorated baggi and ghodi for a royal groom entry',
    heading: 'Royal Baggi & Ghodi',
    body: 'A decorated baggi and ghodi for a royal groom entry that your family and guests will remember.',
    buttonText: 'View Royal Entry',
    buttonLink: '/services#royal-baggi-ghodi',
  },
]

export default function Hero() {
  const [activeSlide, setActiveSlide] = useState(0)
  const [paused, setPaused] = useState(false)
  const [slideProgress, setSlideProgress] = useState(0)

  useEffect(() => {
    if (paused) return
    const interval = setInterval(() => {
      setActiveSlide((c) => (c + 1) % sliderItems.length)
    }, 4500)
    return () => clearInterval(interval)
  }, [paused])

  useEffect(() => {
    if (paused) return
    let rafId: number
    const start = performance.now()
    const tick = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(100, (elapsed / 4500) * 100)
      setSlideProgress(progress)
      if (progress < 100) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [activeSlide, paused])

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ height: '88vh', maxHeight: 780, minHeight: 540 }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides */}
      {sliderItems.map((item, index) => {
        const headingStyle: React.CSSProperties = {
          fontFamily: 'var(--font-playfair), Playfair Display, serif',
          fontSize: 'clamp(1.85rem, 4.5vw, 3.2rem)',
          lineHeight: 1.18,
          color: '#d4aa5a',
          fontWeight: 700,
          margin: '0 0 18px',
        }

        return (
          <div
            key={item.heading}
            aria-hidden={activeSlide !== index}
            className="absolute inset-0 transition-opacity duration-[900ms]"
            style={{
              opacity: activeSlide === index ? 1 : 0,
              zIndex: activeSlide === index ? 2 : 1,
              pointerEvents: activeSlide === index ? 'auto' : 'none',
            }}
          >
            <div
              className="absolute inset-0 transition-transform duration-[6000ms] ease-out"
              style={{
                transform: activeSlide === index ? 'scale(1)' : 'scale(1.06)',
              }}
            >
              <ManagedImage
                imageKey={item.imageKey}
                fallbackSrc={item.image}
                fallbackAlt={item.alt}
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                width={1600}
                height={900}
                className="w-full h-full object-cover"
              />
            </div>
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to right, rgba(20,4,4,0.82) 0%, rgba(20,4,4,0.55) 55%, rgba(20,4,4,0.2) 100%)',
              }}
            />
            <div
              className="absolute inset-0 flex flex-col justify-center pt-16 pb-20 sm:pt-0 sm:pb-16"
              style={{
                paddingLeft: '6%',
                paddingRight: '6%',
                maxWidth: 680,
                opacity: activeSlide === index ? 1 : 0,
                transform: activeSlide === index ? 'translateY(0)' : 'translateY(18px)',
                transition: 'opacity 0.85s ease 0.2s, transform 0.85s ease 0.2s',
              }}
            >
              {item.isPrimaryH1 ? (
                <h1 style={headingStyle}>{item.heading}</h1>
              ) : (
                <h2 style={headingStyle}>{item.heading}</h2>
              )}

              <p
                style={{
                  fontSize: 'clamp(13px, 1.5vw, 15px)',
                  lineHeight: 1.8,
                  color: 'rgba(255,255,255,0.86)',
                  fontWeight: 300,
                  maxWidth: 520,
                  marginBottom: 28,
                }}
              >
                {item.body}
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={item.buttonLink}
                  tabIndex={activeSlide === index ? 0 : -1}
                  className="inline-flex items-center gap-2 transition-transform hover:-translate-y-0.5"
                  style={{
                    background: 'linear-gradient(135deg, #b8933f, #d4aa5a)',
                    color: '#1a0a0a',
                    fontSize: 13,
                    fontWeight: 600,
                    padding: '11px 24px',
                    borderRadius: 50,
                    textDecoration: 'none',
                    boxShadow: '0 6px 24px rgba(184,147,63,0.4)',
                  }}
                >
                  {item.buttonText} <FiArrowRight size={14} />
                </Link>
                {item.showCallBtn && (
                  <a
                    href="tel:+918630920806"
                    tabIndex={activeSlide === index ? 0 : -1}
                    className="inline-flex items-center gap-2 transition-all hover:bg-white/20"
                    style={{
                      border: '1.5px solid rgba(255,255,255,0.5)',
                      color: '#fff',
                      fontSize: 13,
                      fontWeight: 500,
                      padding: '11px 24px',
                      borderRadius: 50,
                      textDecoration: 'none',
                      background: 'rgba(255,255,255,0.06)',
                    }}
                  >
                    <FiPhone size={14} /> Call Now
                  </a>
                )}
              </div>

              {/* Dot indicators */}
              <div className="mt-8 flex items-center justify-center gap-2">
                {sliderItems.map((_, idx) => {
                  const isActive = activeSlide === idx
                  return (
                    <button
                      key={idx}
                      type="button"
                      tabIndex={activeSlide === index ? 0 : -1}
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      style={{
                        height: 16,
                        width: 16,
                        borderRadius: '50%',
                        background: isActive
                          ? `conic-gradient(#b8933f ${slideProgress}%, rgba(255,255,255,0.25) ${slideProgress}% 100%)`
                          : 'rgba(255,255,255,0.2)',
                        border: isActive
                          ? '1px solid rgba(255,255,255,0.95)'
                          : '1px solid rgba(255,255,255,0.3)',
                        padding: 0,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        outline: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <span
                        style={{
                          height: 8,
                          width: 8,
                          borderRadius: '50%',
                          background: isActive ? '#1a0a0a' : '#fff',
                          opacity: isActive ? 0.95 : 0.8,
                        }}
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )
      })}

      {/* Stats strip — bottom right (responsive wrap-safe on small viewports) */}
      <div
        className="absolute bottom-0 right-0 left-0 sm:left-auto grid grid-cols-3 sm:flex"
        style={{ zIndex: 10 }}
      >
        {[
          { num: '35+', lbl: 'Years of Excellence' },
          { num: '5000+', lbl: 'Successful Weddings' },
          { num: '100%', lbl: 'Client Commitment' },
        ].map((s) => (
          <div
            key={s.lbl}
            className="text-center px-2 py-2.5 sm:px-5 sm:py-3.5"
            style={{
              background: 'rgba(15,4,4,0.78)',
              borderTop: '1.5px solid rgba(184,147,63,0.3)',
            }}
          >
            <p
              className="text-lg sm:text-2xl font-bold text-white m-0"
              style={{
                fontFamily: 'var(--font-playfair), Playfair Display, serif',
              }}
            >
              {s.num}
            </p>
            <p
              className="text-[8px] sm:text-[9px] tracking-[0.12em] sm:tracking-[0.2em] uppercase mt-0.5 mb-0 leading-tight"
              style={{ color: '#b8933f' }}
            >
              {s.lbl}
            </p>
          </div>
        ))}
      </div>

      {/* Floating rating badge */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="absolute top-4 right-4 sm:top-6 sm:right-[5%] px-3.5 py-2 sm:px-4 sm:py-3"
        style={{
          zIndex: 10,
          background: 'linear-gradient(135deg, #b8933f, #d4aa5a)',
          borderRadius: 16,
          textAlign: 'center',
          boxShadow: '0 8px 28px rgba(184,147,63,0.45)',
          minWidth: 84,
        }}
      >
        <p
          className="text-lg sm:text-[1.35rem] font-bold m-0"
          style={{
            fontFamily: 'var(--font-playfair), Playfair Display, serif',
            color: '#1a0a0a',
          }}
        >
          ★ 4.9
        </p>
        <p
          className="text-[9px] sm:text-[10px] font-bold tracking-[0.06em] mt-0.5 mb-0"
          style={{
            color: 'rgba(26,10,10,0.75)',
          }}
        >
          Google Rating
        </p>
      </motion.div>
    </section>
  )
}
