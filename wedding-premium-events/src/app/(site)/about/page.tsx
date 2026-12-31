import type { Metadata } from 'next'
import AboutView from '@/components/site/AboutView'
import { getSiteUrl } from '@/lib/api'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

export const revalidate = 300

const ABOUT_TITLE = 'About Great Popular Band | Wedding Band in Dehradun Since 1990'
const ABOUT_DESCRIPTION =
  'Great Popular Band is a trusted wedding band in Dehradun since 1990. Dhol, DJ on Wheels, vintage cars and baraat setups for 5000+ weddings. Know our story.'

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl()
  const images = await fetchPublicWebsiteImages()
  const teamImg = resolveWebsiteImage(
    images,
    'about.story.image',
    '/band/one.jpg',
    'Great Popular Band wedding team with dhol players and band members in Dehradun'
  )

  const absoluteImgUrl = teamImg.desktopUrl.startsWith('http')
    ? teamImg.desktopUrl
    : `${siteUrl}${teamImg.desktopUrl}`

  return {
    title: {
      absolute: ABOUT_TITLE,
    },
    description: ABOUT_DESCRIPTION,
    alternates: {
      canonical: `${siteUrl}/about`,
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: `${siteUrl}/about`,
      title: ABOUT_TITLE,
      description: ABOUT_DESCRIPTION,
      images: [
        {
          url: absoluteImgUrl,
          alt: teamImg.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ABOUT_TITLE,
      description: ABOUT_DESCRIPTION,
      images: [absoluteImgUrl],
    },
  }
}

export default function AboutPage() {
  const siteUrl = getSiteUrl()

  const aboutPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Great Popular Band',
    url: `${siteUrl}/about`,
    description:
      'Great Popular Band is a trusted wedding band in Dehradun, serving families since 1990 with Punjabi Dhol, DJ on Wheels, vintage cars, royal baggis and premium baraat entertainment.',
    about: {
      '@type': 'LocalBusiness',
      name: 'Great Popular Band',
      url: `${siteUrl}/`,
      foundingDate: '1990',
      telephone: '+91-8630920806',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '72, Tilak Road, Near Sai Baba Mandir',
        addressLocality: 'Dehradun',
        addressRegion: 'Uttarakhand',
        postalCode: '248001',
        addressCountry: 'IN',
      },
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema) }}
      />
      <AboutView />
    </>
  )
}
