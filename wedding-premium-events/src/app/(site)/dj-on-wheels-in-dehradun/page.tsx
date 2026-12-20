import type { Metadata } from 'next'
import DjOnWheelsLandingView from '@/components/site/DjOnWheelsLandingView'
import { djOnWheelsFaqs } from '@/data/djOnWheelsDehradun'
import { getSiteUrl } from '@/lib/api'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

const DJ_TITLE = 'DJ on Wheels in Dehradun | Wedding Baraat DJ Setup'
const DJ_DESCRIPTION =
  'Book DJ on Wheels in Dehradun for your wedding baraat. Premium sound, lights and effects. Great Popular Band: 35+ years, 5000+ weddings. Get a free quote.'

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl()
  const images = await fetchPublicWebsiteImages()
  const ogImg = resolveWebsiteImage(
    images,
    'gallery.band.41',
    '/band/forty-one.jpg',
    'DJ on Wheels vehicle with sound and lights in a Dehradun wedding baraat'
  )

  const absoluteOgUrl = ogImg.desktopUrl.startsWith('http')
    ? ogImg.desktopUrl
    : `${siteUrl}${ogImg.desktopUrl}`

  return {
    title: {
      absolute: DJ_TITLE,
    },
    description: DJ_DESCRIPTION,
    keywords: [
      'DJ on Wheels in Dehradun',
      'wedding DJ on Wheels in Dehradun',
      'baraat DJ in Dehradun',
      'mobile DJ for wedding in Dehradun',
      'DJ on Wheels price in Dehradun',
      'Great Popular Band',
    ],
    alternates: {
      canonical: `${siteUrl}/dj-on-wheels-in-dehradun`,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: `${siteUrl}/dj-on-wheels-in-dehradun`,
      title: DJ_TITLE,
      description: DJ_DESCRIPTION,
      images: [
        {
          url: absoluteOgUrl,
          alt: ogImg.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: DJ_TITLE,
      description: DJ_DESCRIPTION,
      images: [absoluteOgUrl],
    },
  }
}

export default function DjOnWheelsDehradunPage() {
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
        name: 'DJ on Wheels in Dehradun',
        item: `${siteUrl}/dj-on-wheels-in-dehradun`,
      },
    ],
  }

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'DJ on Wheels in Dehradun',
    serviceType: 'Mobile DJ for wedding baraat',
    description:
      'Great Popular Band provides DJ on Wheels in Dehradun with premium sound, lighting and special effects for wedding baraats and processions in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie.',
    url: `${siteUrl}/dj-on-wheels-in-dehradun`,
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
    mainEntity: djOnWheelsFaqs.map((faq) => ({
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
      <DjOnWheelsLandingView />
    </>
  )
}
