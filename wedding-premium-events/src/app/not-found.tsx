import React from 'react'
import Link from 'next/link'
import Navbar from '@/components/site/Navbar'
import Footer from '@/components/site/Footer'

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col" style={{ background: 'var(--ivory)' }}>
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
        <p
          className="text-7xl font-bold"
          style={{
            fontFamily: 'var(--font-playfair), Playfair Display, serif',
            color: 'var(--crimson)',
          }}
        >
          404
        </p>
        <div className="gold-divider w-20 mx-auto my-4" />
        <h1
          className="text-2xl font-bold mb-3"
          style={{
            fontFamily: 'var(--font-playfair), Playfair Display, serif',
            color: 'var(--maroon)',
          }}
        >
          Page Not Found
        </h1>
        <p className="mb-8 max-w-md" style={{ color: 'var(--text-mid)' }}>
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link href="/" className="btn-gold">
          Back to Home
        </Link>
      </main>
      <Footer />
    </div>
  )
}
