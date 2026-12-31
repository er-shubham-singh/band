import type { Metadata } from 'next'
import ContactView from '@/components/site/ContactView'
import { getSiteUrl } from '@/lib/api'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

export const revalidate = 300

const CONTACT_TITLE =
  'Contact Us | Wedding Band in Dehradun & DJ on Wheels'
const CONTACT_DESCRIPTION =
  'Book our wedding band in Dehradun & DJ on Wheels in Dehradun. Call +91 8630920806 or visit Tilak Road—serving Rishikesh, Haridwar & Mussoorie 24/7.'

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl()
  const images = await fetchPublicWebsiteImages()
  const ogImg = resolveWebsiteImage(
    images,
    'global.seo.ogDefault',
    '/band/eight.jpg',
    'Contact Great Popular Band for wedding band and DJ on Wheels bookings in Dehradun'
  )

  const absoluteOgUrl = ogImg.desktopUrl.startsWith('http')
    ? ogImg.desktopUrl
    : `${siteUrl}${ogImg.desktopUrl}`

  return {
    title: {
      absolute: CONTACT_TITLE,
    },
    description: CONTACT_DESCRIPTION,
    alternates: {
      canonical: '/contact',
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: `${siteUrl}/contact`,
      title: CONTACT_TITLE,
      description: CONTACT_DESCRIPTION,
      images: [
        {
          url: absoluteOgUrl,
          alt: ogImg.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: CONTACT_TITLE,
      description: CONTACT_DESCRIPTION,
      images: [absoluteOgUrl],
    },
  }
}

export default function ContactPage() {
  return <ContactView />
}
