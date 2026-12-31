import type { Metadata } from 'next'
import PackagesView from '@/components/site/PackagesView'
import { getSiteUrl } from '@/lib/api'
import { fetchPublicWebsiteImages } from '@/lib/serverPublic'
import { resolveWebsiteImage } from '@/lib/websiteImages'

export const revalidate = 300

const PACKAGES_TITLE =
  'Wedding Packages | Wedding Band in Dehradun & DJ on Wheels'
const PACKAGES_DESCRIPTION =
  'Compare wedding band in Dehradun & DJ on Wheels in Dehradun packages—Spark, Thunder, Grand Fest & Supreme baraat plans. Call Great Popular Band for quotes!'

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl()
  const images = await fetchPublicWebsiteImages()
  const ogImg = resolveWebsiteImage(
    images,
    'global.seo.ogDefault',
    '/band/eight.jpg',
    'Great Popular Band wedding and DJ on Wheels packages in Dehradun'
  )

  const absoluteOgUrl = ogImg.desktopUrl.startsWith('http')
    ? ogImg.desktopUrl
    : `${siteUrl}${ogImg.desktopUrl}`

  return {
    title: {
      absolute: PACKAGES_TITLE,
    },
    description: PACKAGES_DESCRIPTION,
    alternates: {
      canonical: '/packages',
    },
    openGraph: {
      type: 'website',
      siteName: 'Great Popular Band',
      locale: 'en_IN',
      url: `${siteUrl}/packages`,
      title: PACKAGES_TITLE,
      description: PACKAGES_DESCRIPTION,
      images: [
        {
          url: absoluteOgUrl,
          alt: ogImg.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: PACKAGES_TITLE,
      description: PACKAGES_DESCRIPTION,
      images: [absoluteOgUrl],
    },
  }
}

export default function PackagesPage() {
  return <PackagesView />
}
