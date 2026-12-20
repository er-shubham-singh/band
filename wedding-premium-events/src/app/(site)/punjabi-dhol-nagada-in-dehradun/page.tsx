import type { Metadata } from 'next'
import PunjabiDholLandingView from '@/components/site/PunjabiDholLandingView'
import { dholFaqs } from '@/data/punjabiDholDehradun'
import { getSiteUrl } from '@/lib/api'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

const DHOL_TITLE = 'Punjabi Dhol & Nagada in Dehradun | Wedding Baraat Dhol'
const DHOL_DESCRIPTION =
  'Book Punjabi Dhol and Nagada players in Dehradun for your baraat. Great Popular Band: 35+ years, 5000+ weddings. Custom packages. Call or WhatsApp now.'

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl()
  const images = await fetchPublicWebsiteImages()
  const ogImg = resolveWebsiteImage(
    images,
    'services.punjabi-dhol',
    '/band/one.jpg',
    'Punjabi dhol players performing at a baraat in Dehradun'
  )

  const absoluteOgUrl = ogImg.desktopUrl.startsWith('http')
    ? ogImg.desktopUrl
    : `${siteUrl}${ogImg.desktopUrl}`

  return {
    title: {
      absolute: DHOL_TITLE,
    },
    description: DHOL_DESCRIPTION,
    keywords: [
      'Punjabi dhol in Dehradun',
      'dhol and nagada in Dehradun',
      'dhol players for wedding in Dehradun',
      'baraat dhol in Dehradun',
      'dhol for wedding in Dehradun',
      'Great Popular Band',
    ],
    alternates: {
      canonical: `${siteUrl}/punjabi-dhol-nagada-in-dehradun`,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: `${siteUrl}/punjabi-dhol-nagada-in-dehradun`,
      title: DHOL_TITLE,
      description: DHOL_DESCRIPTION,
      images: [
        {
          url: absoluteOgUrl,
          alt: ogImg.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: DHOL_TITLE,
      description: DHOL_DESCRIPTION,
      images: [absoluteOgUrl],
    },
  }
}

export default function PunjabiDholDehradunPage() {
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
        name: 'Punjabi Dhol & Nagada',
        item: `${siteUrl}/punjabi-dhol-nagada-in-dehradun`,
      },
    ],
  }

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Punjabi Dhol and Nagada in Dehradun',
    serviceType: 'Wedding dhol and nagada players for baraat',
    description:
      'Great Popular Band provides high-energy Punjabi Dhol and Nagada players for wedding baraats, groom entries and processions in Dehradun, Rishikesh, Haridwar, Roorkee and Mussoorie.',
    url: `${siteUrl}/punjabi-dhol-nagada-in-dehradun`,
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
    mainEntity: dholFaqs.map((faq) => ({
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
      <PunjabiDholLandingView />
    </>
  )
}
