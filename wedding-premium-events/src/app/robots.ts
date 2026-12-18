import type { MetadataRoute } from 'next'
import { getSiteUrl, type SiteSettings } from '@/lib/api'
import { serverFetchPublic } from '@/lib/serverPublic'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const siteUrl = getSiteUrl()
  const res = await serverFetchPublic<{ settings: SiteSettings }>('/public/settings')
  const allowIndex = res.data?.settings?.robotsIndexSite ?? true

  if (!allowIndex) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
      sitemap: `${siteUrl}/sitemap.xml`,
    }
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/admin/', '/api/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
