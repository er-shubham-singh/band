import React from 'react'
import Navbar from '@/components/site/Navbar'
import Footer from '@/components/site/Footer'
import { WebsiteImagesProvider } from '@/components/site/WebsiteImagesContext'
import { fetchPublicWebsiteImages } from '@/lib/websiteImages'

export const dynamic = 'force-dynamic'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const initialImages = await fetchPublicWebsiteImages()

  return (
    <WebsiteImagesProvider initialImages={initialImages}>
      <div className="min-h-screen w-full" style={{ background: 'var(--ivory)' }}>
        <Navbar />
        <main className="relative w-full overflow-x-hidden">{children}</main>
        <Footer />
      </div>
    </WebsiteImagesProvider>
  )
}
