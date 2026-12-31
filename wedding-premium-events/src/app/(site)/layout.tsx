import React from 'react'
import Navbar from '@/components/site/Navbar'
import Footer from '@/components/site/Footer'
import MotionProvider from '@/components/site/MotionProvider'
import { WebsiteImagesProvider } from '@/components/site/WebsiteImagesContext'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const initialImages = await fetchPublicWebsiteImages()

  return (
    <WebsiteImagesProvider initialImages={initialImages}>
      <MotionProvider>
        <div className="min-h-screen w-full" style={{ background: 'var(--ivory)' }}>
          <Navbar />
          <main className="relative w-full overflow-x-hidden">{children}</main>
          <Footer />
        </div>
      </MotionProvider>
    </WebsiteImagesProvider>
  )
}
