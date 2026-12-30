import type { Metadata } from 'next'
import { Playfair_Display, Cormorant_Garamond, Outfit } from 'next/font/google'
import './globals.css'
import { resolveWebsiteImage } from '@/lib/websiteImages'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
})

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
})

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') ||
  'https://www.greatpopularband.com'

export async function generateMetadata(): Promise<Metadata> {
  const images = await fetchPublicWebsiteImages()
  const ogImg = resolveWebsiteImage(
    images,
    'global.seo.ogDefault',
    '/band/eight.jpg',
    'Great Popular Band Royal Baraat Celebration'
  )

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: 'Great Popular Band | Wedding & Event Management',
      template: '%s | Great Popular Band',
    },
    description:
      'Premium wedding and event planning with elegant ceremonies, live music, Punjabi Dhol, DJ on Wheels, royal baggis, vintage cars, and unforgettable celebration design.',
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
        { url: '/favicon-512x512.png', sizes: '512x512', type: 'image/png' },
      ],
      shortcut: ['/favicon.ico'],
      apple: [
        { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      ],
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: siteUrl,
      images: [
        {
          url: ogImg.desktopUrl,
          alt: ogImg.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
    },
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${cormorant.variable} ${outfit.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  )
}
