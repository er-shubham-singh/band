'use client'

import React, { useEffect, useState } from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import ManagedImage from './ManagedImage'

export interface GalleryItem {
  title: string
  category: string
  imageKey: string
  image: string
  alt?: string
  caption?: string
  description?: string
}

export default function GallerySlider({ items }: { items: GalleryItem[] }) {
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(3)

  useEffect(() => {
    const syncVisible = () => {
      if (window.innerWidth < 640) setVisible(1)
      else if (window.innerWidth < 1024) setVisible(2)
      else setVisible(3)
    }
    syncVisible()
    window.addEventListener('resize', syncVisible)
    return () => window.removeEventListener('resize', syncVisible)
  }, [])

  const max = Math.max(0, items.length - visible)
  const safeIndex = Math.min(index, max)
  const prev = () => setIndex((i) => Math.max(0, i - 1))
  const next = () => setIndex((i) => Math.min(max, i + 1))

  return (
    <div className="relative">
      <div className="overflow-hidden">
        <div
          className="flex gap-4 transition-transform duration-500 ease-in-out"
          style={{
            transform: `translateX(calc(-${safeIndex * (100 / visible)}% - ${safeIndex * (16 / visible)}px))`,
          }}
        >
          {items.map((item, i) => (
            <div
              key={item.imageKey || i}
              className="flex-shrink-0 group overflow-hidden rounded-2xl relative cursor-pointer"
              style={{
                width:
                  visible === 1
                    ? '100%'
                    : `calc(${100 / visible}% - ${((visible - 1) * 16) / visible}px)`,
                border: '1px solid rgba(184,147,63,0.15)',
                boxShadow: '0 4px 20px rgba(155,28,28,0.08)',
              }}
            >
              <ManagedImage
                imageKey={item.imageKey}
                fallbackSrc={item.image}
                fallbackAlt={
                  item.alt || item.caption || item.title || 'Great Popular Band celebration'
                }
                defaultObjectPosition="50% 25%"
                loading="lazy"
                width={600}
                height={400}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="w-full h-60 sm:h-56 object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {item.caption && (
                <div
                  className="absolute inset-0 flex items-end opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: 'linear-gradient(0deg,rgba(74,14,14,0.65),transparent 55%)',
                  }}
                >
                  <p
                    className="p-3 text-white text-sm font-medium"
                    style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
                  >
                    {item.caption}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {max > 0 && (
        <div className="flex justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={prev}
            disabled={safeIndex === 0}
            aria-label="Previous gallery slide"
            className="h-10 w-10 rounded-full flex items-center justify-center transition-all disabled:opacity-30 hover:bg-[#fef2f2]"
            style={{ border: '2px solid var(--crimson)', color: 'var(--crimson)' }}
          >
            <FiChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={next}
            disabled={safeIndex >= max}
            aria-label="Next gallery slide"
            className="h-10 w-10 rounded-full flex items-center justify-center transition-all disabled:opacity-30 hover:bg-[#fef2f2]"
            style={{ border: '2px solid var(--crimson)', color: 'var(--crimson)' }}
          >
            <FiChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  )
}
