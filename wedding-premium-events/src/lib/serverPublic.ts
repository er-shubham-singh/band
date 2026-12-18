import { isBackendConfiguredForRuntime } from './api'
import type { WebsiteImageMap } from './websiteImages'

export async function serverFetchPublic<T>(
  endpoint: string
): Promise<{ success: boolean; data: T | null }> {
  if (!isBackendConfiguredForRuntime()) {
    return { success: false, data: null }
  }

  try {
    const pub = await import('@/lib/supabase/handlers/public')
    const [pathOnly, qs = ''] = endpoint.split('?')
    const sp = new URLSearchParams(qs)

    if (pathOnly === '/public/settings') {
      const data = await pub.queryPublicSettings()
      return { success: true, data: data as T }
    }
    if (pathOnly === '/public/blogs') {
      const data = await pub.queryPublicBlogs(sp)
      return { success: true, data: data as T }
    }
    if (pathOnly.startsWith('/public/blogs/')) {
      const slug = decodeURIComponent(pathOnly.replace('/public/blogs/', ''))
      const data = await pub.queryPublicBlogBySlug(
        slug,
        sp.get('previewToken') || undefined
      )
      return { success: true, data: data as T }
    }
    if (pathOnly === '/public/categories') {
      const data = await pub.queryPublicCategories()
      return { success: true, data: data as T }
    }
    if (pathOnly.startsWith('/public/categories/')) {
      const slug = decodeURIComponent(pathOnly.replace('/public/categories/', ''))
      const page = Math.max(1, Number(sp.get('page')) || 1)
      const data = await pub.queryPublicCategoryBySlug(slug, page)
      return { success: true, data: data as T }
    }
    if (pathOnly === '/public/tags') {
      const data = await pub.queryPublicTags()
      return { success: true, data: data as T }
    }
    if (pathOnly === '/public/sitemap-entries') {
      const data = await pub.querySitemapEntries()
      return { success: true, data: data as T }
    }
    if (pathOnly === '/public/website-images') {
      const images = await pub.queryPublicWebsiteImagesMap()
      return { success: true, data: { images } as T }
    }

    return { success: false, data: null }
  } catch (error) {
    console.error(
      `[serverFetchPublic] Failed on ${endpoint}:`,
      error instanceof Error ? error.message : error
    )
    return { success: false, data: null }
  }
}

export async function fetchPublicWebsiteImages(): Promise<WebsiteImageMap> {
  if (!isBackendConfiguredForRuntime()) {
    return {}
  }
  try {
    const { queryPublicWebsiteImagesMap } = await import(
      '@/lib/supabase/handlers/public'
    )
    return await queryPublicWebsiteImagesMap()
  } catch (error) {
    console.error(
      '[fetchPublicWebsiteImages] Failed:',
      error instanceof Error ? error.message : error
    )
    return {}
  }
}
