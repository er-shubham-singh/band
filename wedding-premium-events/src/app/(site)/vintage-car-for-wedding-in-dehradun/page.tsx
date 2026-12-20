import type { Metadata } from 'next'
import VintageCarLandingView from '@/components/site/VintageCarLandingView'
import { vintageCarFaqs } from '@/data/vintageCarDehradun'
import { getSiteUrl } from '@/lib/api'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

const VINTAGE_TITLE = 'Vintage Car for Wedding in Dehradun | Groom Entry Car'
const VINTAGE_DESCRIPTION =
  'Book a decorated vintage car for your wedding in Dehradun. Classic styling, floral decor and a royal groom entry. Great Popular Band, 35+ years. Get a quote.'

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl()
  const images = await fetchPublicWebsiteImages()
  const ogImg = resolveWebsiteImage(
    images,
    'services.vintage-cars',
    '/band/seven.jpg',
    'Decorated vintage car for groom entry at a wedding in Dehradun'
  )

  const absoluteOgUrl = ogImg.desktopUrl.startsWith('http')
    ? ogImg.desktopUrl
    : `${siteUrl}${ogImg.desktopUrl}`

  return {
    title: {
      absolute: VINTAGE_TITLE,
    },
    description: VINTAGE_DESCRIPTION,
    keywords: [
      'vintage car for wedding in Dehradun',
      'vintage car on rent for wedding in Dehradun',
      'decorated car for groom entry in Dehradun',
      'vintage car for baraat in Dehradun',
      'wedding car rental in Dehradun',
      'Great Popular Band',
    ],
    alternates: {
      canonical: `${siteUrl}/vintage-car-for-wedding-in-dehradun`,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: `${siteUrl}/vintage-car-for-wedding-in-dehradun`,
      title: VINTAGE_TITLE,
      description: VINTAGE_DESCRIPTION,
      images: [
        {
          url: absoluteOgUrl,
          alt: ogImg.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: VINTAGE_TITLE,
      description: VINTAGE_DESCRIPTION,
      images: [absoluteOgUrl],
    },
  }
}

export default function VintageCarDehradunPage() {
  const siteUrl = getSiteUrl()

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${siteUrl}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Services',
        item: `${siteUrl}/services`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Vintage Car for Wedding in Dehradun',
        item: `${siteUrl}/vintage-car-for-wedding-in-dehradun`,
      },
    ],
  }

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Vintage Car for Wedding in Dehradun',
    serviceType: 'Decorated vintage and luxury cars for groom entry',
    description:
      'Great Popular Band provides beautifully decorated vintage and luxury cars for groom entries and wedding arrivals in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie.',
    url: `${siteUrl}/vintage-car-for-wedding-in-dehradun`,
    areaServed: ['Dehradun', 'Rishikesh', 'Haridwar', 'Roorkee', 'Mussoorie'],
    provider: {
      '@type': 'LocalBusiness',
      name: 'Great Popular Band',
      url: `${siteUrl}/`,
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

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: vintageCarFaqs.map((faq) => ({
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <VintageCarLandingView />
    </>
  )
}
