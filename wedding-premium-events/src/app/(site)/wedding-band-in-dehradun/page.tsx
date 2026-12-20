import type { Metadata } from 'next'
import DehradunLandingView from '@/components/site/DehradunLandingView'
import { dehradunFaqs } from '@/data/weddingBandDehradun'
import { getSiteUrl } from '@/lib/api'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

const LANDING_TITLE = 'Wedding Band in Dehradun Since 1990 | Great Popular Band'
const LANDING_DESCRIPTION =
  "Looking for a wedding band in Dehradun? Explore Great Popular Band's wedding band teams, Punjabi Dhol, DJ on Wheels, royal baggi and baraat services. Contact us for a quote."

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl()
  const images = await fetchPublicWebsiteImages()
  const ogImg = resolveWebsiteImage(
    images,
    'services.wedding-band-teams',
    '/band/nineteen.jpg',
    'Wedding band leading a baraat procession in Dehradun'
  )

  const absoluteOgUrl = ogImg.desktopUrl.startsWith('http')
    ? ogImg.desktopUrl
    : `${siteUrl}${ogImg.desktopUrl}`

  return {
    title: {
      absolute: LANDING_TITLE,
    },
    description: LANDING_DESCRIPTION,
    keywords: [
      'wedding band in Dehradun',
      'best wedding band in Dehradun',
      'baraat band in Dehradun',
      'wedding band price in Dehradun',
      'DJ on Wheels in Dehradun',
      'Great Popular Band',
    ],
    alternates: {
      canonical: `${siteUrl}/wedding-band-in-dehradun`,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: `${siteUrl}/wedding-band-in-dehradun`,
      title: LANDING_TITLE,
      description: LANDING_DESCRIPTION,
      images: [
        {
          url: absoluteOgUrl,
          alt: ogImg.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: LANDING_TITLE,
      description: LANDING_DESCRIPTION,
      images: [absoluteOgUrl],
    },
  }
}

export default function WeddingBandDehradunPage() {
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
        name: 'Wedding Band in Dehradun',
        item: `${siteUrl}/wedding-band-in-dehradun`,
      },
    ],
  }

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Wedding Band in Dehradun',
    serviceType: 'Wedding Band & Baraat Entertainment',
    description:
      'Live wedding band teams, Punjabi Dhol and Nagada, DJ on Wheels, vintage cars, royal baggi and ghodi, and decorative umbrella lights for baraats and wedding receptions in Dehradun and nearby Uttarakhand cities.',
    url: `${siteUrl}/wedding-band-in-dehradun`,
    areaServed: ['Dehradun', 'Rishikesh', 'Haridwar', 'Roorkee', 'Mussoorie'],
    provider: {
      '@type': 'LocalBusiness',
      name: 'Great Popular Band',
      url: `${siteUrl}/`,
      foundingDate: '1990',
      telephone: '+91-8630920806',
      email: 'greatpopularbanddehradun@gmail.com',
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
    mainEntity: dehradunFaqs.map((faq) => ({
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
      <DehradunLandingView />
    </>
  )
}
