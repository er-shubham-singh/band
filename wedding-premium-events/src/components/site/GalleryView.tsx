'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { m } from 'framer-motion'
import CTASection from '@/components/site/CTASection'
import ManagedImage from '@/components/site/ManagedImage'
import { useWebsiteImages } from '@/components/site/WebsiteImagesContext'
import { resolveWebsiteImage } from '@/lib/websiteImages'
import galleryItems, { videoItems } from '@/data/gallery'

const ITEMS_PER_PAGE = 12
const MotionDiv = m.div

export default function GalleryView() {
  const websiteImages = useWebsiteImages()
  const [currentPage, setCurrentPage] = useState(1)
  const [activeTab, setActiveTab] = useState<'images' | 'videos'>('images')
  const [modalVideo, setModalVideo] = useState<(typeof videoItems)[number] | null>(null)
  const gallerySectionRef = useRef<HTMLElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const totalPages = Math.ceil(galleryItems.length / ITEMS_PER_PAGE)
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
    return galleryItems.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [currentPage])

  useEffect(() => {
    if (activeTab === 'images') setCurrentPage(1)
  }, [activeTab])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setModalVideo(null)
    }

    if (modalVideo) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = ''
      if (videoRef.current) {
        videoRef.current.pause()
        videoRef.current.currentTime = 0
      }
    }

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [modalVideo])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    gallerySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="w-full">
      <section
        className="relative py-20 sm:py-28"
        style={{ background: 'linear-gradient(135deg,#9b1c1c,#4a0e0e)' }}
      >
        <div className="section-frame text-center">
          <div>
            <span className="section-label" style={{ color: 'rgba(245,232,200,0.7)' }}>
              Memories
            </span>
            <h1
              className="mt-4 text-4xl sm:text-5xl font-bold text-white"
              style={{ fontFamily: 'var(--font-playfair), Playfair Display, serif' }}
            >
              Our Celebration Gallery
            </h1>
            <div
              className="h-0.5 w-24 mx-auto mt-5 mb-6"
              style={{ background: 'rgba(184,147,63,0.6)' }}
            />
            <p
              className="text-lg max-w-xl mx-auto"
              style={{ color: 'rgba(255,255,255,0.7)', fontWeight: 300 }}
            >
              Moments we&apos;ve had the privilege of being part of - from grand Baraats to
              intimate ceremonies.
            </p>
          </div>
        </div>
      </section>

      <section
        ref={gallerySectionRef}
        className="py-16 sm:py-24"
        style={{ background: 'var(--ivory)' }}
      >
        <div className="section-frame">
          <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
            {(['images', 'videos'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className="px-5 py-3 rounded-full text-sm font-semibold transition focus:outline-none"
                style={{
                  color: activeTab === tab ? '#fff' : '#4a0e0e',
                  background: activeTab === tab ? '#9b1c1c' : '#fffaf0',
                  border: '1px solid rgba(74,14,14,0.25)',
                }}
                aria-pressed={activeTab === tab}
              >
                {tab === 'images' ? 'Images' : 'Videos'}
              </button>
            ))}
          </div>

          {activeTab === 'images' ? (
            <>
              <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
                {paginatedItems.map((item, i) => (
                  <MotionDiv
                    key={`${item.image}-${i}`}
                    className="break-inside-avoid mb-5 group overflow-hidden rounded-2xl relative cursor-pointer"
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: (i % 6) * 0.04 }}
                  >
                    <ManagedImage
                      imageKey={item.imageKey}
                      fallbackSrc={item.image}
                      fallbackAlt={
                        item.caption ||
                        item.title ||
                        `Gallery ${(currentPage - 1) * ITEMS_PER_PAGE + i + 1}`
                      }
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="w-full h-auto block transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    {(item.caption || item.title) && (
                      <div
                        className="absolute inset-0 flex items-end opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        style={{
                          background:
                            'linear-gradient(0deg,rgba(74,14,14,0.7) 0%,transparent 55%)',
                        }}
                      >
                        <p
                          className="p-4 text-white text-sm font-medium"
                          style={{
                            fontFamily: 'var(--font-playfair), Playfair Display, serif',
                          }}
                        >
                          {item.caption || item.title}
                        </p>
                      </div>
                    )}
                  </MotionDiv>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 rounded-full text-sm font-semibold transition disabled:opacity-45 disabled:cursor-not-allowed"
                    style={{
                      color: '#4a0e0e',
                      border: '1px solid rgba(74,14,14,0.25)',
                      background: '#fffaf0',
                    }}
                  >
                    Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, index) => {
                    const page = index + 1
                    const isActive = currentPage === page

                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => handlePageChange(page)}
                        className="h-10 w-10 rounded-full text-sm font-semibold transition"
                        style={{
                          color: isActive ? '#fff' : '#4a0e0e',
                          border: '1px solid rgba(74,14,14,0.25)',
                          background: isActive ? '#9b1c1c' : '#fffaf0',
                        }}
                        aria-label={`Go to gallery page ${page}`}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        {page}
                      </button>
                    )
                  })}

                  <button
                    type="button"
                    onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 rounded-full text-sm font-semibold transition disabled:opacity-45 disabled:cursor-not-allowed"
                    style={{
                      color: '#4a0e0e',
                      border: '1px solid rgba(74,14,14,0.25)',
                      background: '#fffaf0',
                    }}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {videoItems.map((video) => (
                <div
                  key={video.id}
                  className="group overflow-hidden rounded-2xl relative cursor-pointer"
                  onClick={() => setModalVideo(video)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') setModalVideo(video)
                  }}
                  style={{
                    border: '1px solid rgba(184,147,63,0.15)',
                    background: '#fff',
                  }}
                >
                  <ManagedImage
                    imageKey={video.posterKey}
                    fallbackSrc={video.poster}
                    fallbackAlt={video.title}
                    width={600}
                    height={400}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-[#4a0e0e]">
                      ▶ Watch Video
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-semibold mb-1" style={{ color: '#4a0e0e' }}>
                      {video.title}
                    </h3>
                    <p className="text-sm text-[#6f4d4d]">{video.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {modalVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-label={modalVideo.title}
          onClick={() => setModalVideo(null)}
        >
          <div
            className="relative w-full max-w-4xl rounded-3xl bg-[#110909] overflow-hidden"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalVideo(null)}
              className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition hover:bg-black"
              aria-label="Close video"
            >
              ✕
            </button>
            <video
              ref={videoRef}
              key={modalVideo.id}
              controls
              autoPlay
              playsInline
              poster={
                resolveWebsiteImage(
                  websiteImages,
                  modalVideo.posterKey,
                  modalVideo.poster,
                  modalVideo.title
                ).desktopUrl
              }
              className="w-full max-h-[80vh] bg-black"
            >
              <source src={modalVideo.src} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <div className="p-5 text-white bg-[#0f0b0b]">
              <h3 className="text-xl font-semibold mb-1">{modalVideo.title}</h3>
              <p className="text-sm leading-6 text-[#d9c8b8]">{modalVideo.description}</p>
            </div>
          </div>
        </div>
      )}

      <CTASection />
    </div>
  )
}
