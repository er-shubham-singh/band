import type { Metadata } from 'next'
import HomeView from '@/components/site/HomeView'
import { homeFaqs } from '@/data/faqs'
import { getSiteUrl } from '@/lib/api'
import {
  getGoogleBusinessReviews,
  toPublicGoogleReviewsPayload,
} from '@/lib/googleReviews'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

export const revalidate = 300

const HOME_TITLE = 'Wedding Band in Dehradun | DJ on Wheels | Great Popular Band'
const HOME_DESCRIPTION =
  'Looking for the best wedding band in Dehradun? Great Popular Band offers Dhol, DJ on Wheels in Dehradun, vintage cars and baraat setups. 35+ years. Call now!'

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl()
  const images = await fetchPublicWebsiteImages()
  const ogImg = resolveWebsiteImage(
    images,
    'global.seo.ogDefault',
    '/band/eight.jpg',
    'Best wedding band in Dehradun performing at a royal wedding baraat by Great Popular Band'
  )

  const absoluteOgUrl = ogImg.desktopUrl.startsWith('http')
    ? ogImg.desktopUrl
    : `${siteUrl}${ogImg.desktopUrl}`

  return {
    title: {
      absolute: HOME_TITLE,
    },
    description: HOME_DESCRIPTION,
    keywords: [
      'best wedding band in Dehradun',
      'wedding band in Dehradun',
      'DJ on Wheels in Dehradun',
      'Punjabi Dhol Dehradun',
      'royal baggi Dehradun',
      'vintage car baraat Dehradun',
      'Great Popular Band',
    ],
    alternates: {
      canonical: `${siteUrl}/`,
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: `${siteUrl}/`,
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      images: [
        {
          url: absoluteOgUrl,
          alt: ogImg.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      images: [absoluteOgUrl],
    },
  }
}

export default async function HomePage() {
  const siteUrl = getSiteUrl()
  const googleReviews = toPublicGoogleReviewsPayload(
    await getGoogleBusinessReviews()
  )

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Great Popular Band',
    description:
      'Great Popular Band is a trusted wedding entertainment provider in Dehradun offering wedding band, Punjabi Dhol, DJ on Wheels, vintage cars, royal baggi, ghodi and decorative umbrella lights with over 35 years of experience.',
    url: `${siteUrl}/`,
    logo: `${siteUrl}/image.png`,
    image: `${siteUrl}/band/eight.jpg`,
    telephone: '+91-6396335153',
    email: 'greatpopularbanddehradun@gmail.com',
    foundingDate: '1990',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '72, Tilak Road, Near Sai Baba Mandir',
      addressLocality: 'Dehradun',
      addressRegion: 'Uttarakhand',
      postalCode: '248001',
      addressCountry: 'IN',
    },
    areaServed: ['Dehradun', 'Rishikesh', 'Haridwar', 'Roorkee', 'Mussoorie'],
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: '00:00',
      closes: '23:59',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Wedding Entertainment Services',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: 'Wedding Band in Dehradun' },
        },
        {
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: 'Punjabi Dhol and Nagada' },
        },
        {
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: 'DJ on Wheels in Dehradun' },
        },
        {
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: 'Vintage Car for Groom Entry' },
        },
        {
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: 'Royal Baggi and Ghodi' },
        },
        {
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: 'Decorative Umbrella Lights' },
        },
      ],
    },
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: homeFaqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <HomeView googleReviews={googleReviews} />
    </>
  )
}
