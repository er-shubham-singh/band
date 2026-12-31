import type { Metadata } from 'next'
import GalleryView from '@/components/site/GalleryView'
import { getSiteUrl } from '@/lib/api'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

export const revalidate = 300

const GALLERY_TITLE =
  'Gallery | Wedding Band in Dehradun & DJ on Wheels Photos'
const GALLERY_DESCRIPTION =
  'Browse photos & videos from our wedding band in Dehradun and DJ on Wheels in Dehradun baraats. See dhol, vintage cars & umbrella lights. Book Great Popular Band!'

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl()
  const images = await fetchPublicWebsiteImages()
  const ogImg = resolveWebsiteImage(
    images,
    'global.seo.ogDefault',
    '/band/eight.jpg',
    'Great Popular Band wedding celebration gallery in Dehradun'
  )

  const absoluteOgUrl = ogImg.desktopUrl.startsWith('http')
    ? ogImg.desktopUrl
    : `${siteUrl}${ogImg.desktopUrl}`

  return {
    title: {
      absolute: GALLERY_TITLE,
    },
    description: GALLERY_DESCRIPTION,
    alternates: {
      canonical: '/gallery',
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: `${siteUrl}/gallery`,
      title: GALLERY_TITLE,
      description: GALLERY_DESCRIPTION,
      images: [
        {
          url: absoluteOgUrl,
          alt: ogImg.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: GALLERY_TITLE,
      description: GALLERY_DESCRIPTION,
      images: [absoluteOgUrl],
    },
  }
}

export default function GalleryPage() {
  return <GalleryView />
}
