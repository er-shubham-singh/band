import type { Metadata } from 'next'
import ServicesView from '@/components/site/ServicesView'
import services from '@/data/services'
import { getSiteUrl } from '@/lib/api'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

export const revalidate = 300

const SERVICES_TITLE = 'Wedding Band, DJ on Wheels & Baraat Services in Dehradun'
const SERVICES_DESCRIPTION =
  'Explore wedding band, Punjabi Dhol, DJ on Wheels in Dehradun, vintage cars, baggi, umbrella lights, special effects and event coordinators. Get a free quote today!'

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl()
  const images = await fetchPublicWebsiteImages()
  const ogImg = resolveWebsiteImage(
    images,
    'services.wedding-band-teams',
    '/band/nineteen.jpg',
    'Wedding band team performing in a Dehradun baraat'
  )

  const absoluteImgUrl = ogImg.desktopUrl.startsWith('http')
    ? ogImg.desktopUrl
    : `${siteUrl}${ogImg.desktopUrl}`

  return {
    title: {
      absolute: SERVICES_TITLE,
    },
    description: SERVICES_DESCRIPTION,
    alternates: {
      canonical: `${siteUrl}/services`,
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: `${siteUrl}/services`,
      title: SERVICES_TITLE,
      description: SERVICES_DESCRIPTION,
      images: [
        {
          url: absoluteImgUrl,
          alt: ogImg.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: SERVICES_TITLE,
      description: SERVICES_DESCRIPTION,
      images: [absoluteImgUrl],
    },
  }
}

export default function ServicesPage() {
  const siteUrl = getSiteUrl()

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: SERVICES_TITLE,
    url: `${siteUrl}/services`,
    itemListElement: services.map((service, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Service',
        name: service.title,
        description: service.description,
        url: `${siteUrl}/services/${service.slug}`,
        areaServed: 'Dehradun',
        provider: {
          '@type': 'LocalBusiness',
          name: 'Great Popular Band',
          url: `${siteUrl}/`,
        },
      },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <ServicesView />
    </>
  )
}
