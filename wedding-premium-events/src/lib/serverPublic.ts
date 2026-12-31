import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { isBackendConfiguredForRuntime } from './api'
import type { BlogPost, Category, PaginationInfo, SiteSettings } from './api'
import type { WebsiteImageMap } from './websiteImages'

const SUPABASE_QUERY_TIMEOUT_MS = 3500

export interface BlogListingData {
  posts: BlogPost[]
  featuredPost: BlogPost | null
  categories: Category[]
  pagination: PaginationInfo
}

let lastKnownWebsiteImages: WebsiteImageMap = {}
let lastKnownSettings: { settings: SiteSettings } | null = null
let lastKnownBlogListing: BlogListingData | null = null

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${ms}ms`))
    }, ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (err) => {
        clearTimeout(timer)
        reject(err)
      }
    )
  })
}

const getCachedPublicSettings = unstable_cache(
  async () => {
    const { queryPublicSettings } = await import('@/lib/supabase/handlers/public')
    return await withTimeout(
      queryPublicSettings(),
      SUPABASE_QUERY_TIMEOUT_MS,
      'queryPublicSettings'
    )
  },
  ['public-site-settings'],
  { revalidate: 300, tags: ['site-settings'] }
)

const getCachedWebsiteImages = unstable_cache(
  async () => {
    const { queryPublicWebsiteImagesMap } = await import(
      '@/lib/supabase/handlers/public'
    )
    return await withTimeout(
      queryPublicWebsiteImagesMap(),
      SUPABASE_QUERY_TIMEOUT_MS,
      'queryPublicWebsiteImagesMap'
    )
  },
  ['public-website-images'],
  { revalidate: 300, tags: ['website-images'] }
)

const getCachedPublicBlogs = unstable_cache(
  async (qs: string): Promise<BlogListingData> => {
    const { queryPublicBlogs } = await import('@/lib/supabase/handlers/public')
    return await withTimeout(
      queryPublicBlogs(new URLSearchParams(qs)),
      SUPABASE_QUERY_TIMEOUT_MS,
      'queryPublicBlogs'
    )
  },
  ['public-blog-listing'],
  { revalidate: 120, tags: ['public-blogs', 'site-settings'] }
)

export const fetchCachedPublicBlogs = cache(
  async (params: {
    page?: number
    q?: string
    tag?: string
  }): Promise<BlogListingData | null> => {
    if (!isBackendConfiguredForRuntime()) {
      return null
    }
    const sp = new URLSearchParams({
      page: String(Math.max(1, params.page || 1)),
    })
    if (params.q) sp.set('q', params.q)
    if (params.tag) sp.set('tag', params.tag)

    const isDefaultFirstPage =
      (params.page || 1) === 1 && !params.q && !params.tag

    try {
      const data = await getCachedPublicBlogs(sp.toString())
      if (isDefaultFirstPage && data) {
        lastKnownBlogListing = data
      }
      return data
    } catch (error) {
      console.error(
        '[fetchCachedPublicBlogs] Failed:',
        error instanceof Error ? error.message : error
      )
      return isDefaultFirstPage ? lastKnownBlogListing : null
    }
  }
)

export const fetchCachedPublicSettings = cache(
  async (): Promise<{ settings: SiteSettings } | null> => {
    if (!isBackendConfiguredForRuntime()) {
      return null
    }
    try {
      const data = await getCachedPublicSettings()
      if (data?.settings) {
        lastKnownSettings = data
      }
      return data
    } catch (error) {
      console.error(
        '[fetchCachedPublicSettings] Failed:',
        error instanceof Error ? error.message : error
      )
      return lastKnownSettings
    }
  }
)

export async function serverFetchPublic<T>(
  endpoint: string
): Promise<{ success: boolean; data: T | null }> {
  if (!isBackendConfiguredForRuntime()) {
    return { success: false, data: null }
  }

  try {
    const [pathOnly, qs = ''] = endpoint.split('?')

    if (pathOnly === '/public/settings') {
      const data = await fetchCachedPublicSettings()
      return data ? { success: true, data: data as T } : { success: false, data: null }
    }
    if (pathOnly === '/public/website-images') {
      const images = await fetchPublicWebsiteImages()
      return { success: true, data: { images } as T }
    }

    if (pathOnly === '/public/blogs') {
      const sp = new URLSearchParams(qs)
      const data = await fetchCachedPublicBlogs({
        page: Math.max(1, Number(sp.get('page')) || 1),
        q: sp.get('q')?.trim() || '',
        tag: sp.get('tag')?.trim() || '',
      })
      return data ? { success: true, data: data as T } : { success: false, data: null }
    }
    const pub = await import('@/lib/supabase/handlers/public')
    const sp = new URLSearchParams(qs)

    if (pathOnly.startsWith('/public/blogs/')) {
      const slug = decodeURIComponent(pathOnly.replace('/public/blogs/', ''))
      const data = await withTimeout(
        pub.queryPublicBlogBySlug(slug, sp.get('previewToken') || undefined),
        SUPABASE_QUERY_TIMEOUT_MS,
        'queryPublicBlogBySlug'
      )
      return { success: true, data: data as T }
    }
    if (pathOnly === '/public/categories') {
      const data = await withTimeout(
        pub.queryPublicCategories(),
        SUPABASE_QUERY_TIMEOUT_MS,
        'queryPublicCategories'
      )
      return { success: true, data: data as T }
    }
    if (pathOnly.startsWith('/public/categories/')) {
      const slug = decodeURIComponent(pathOnly.replace('/public/categories/', ''))
      const page = Math.max(1, Number(sp.get('page')) || 1)
      const data = await withTimeout(
        pub.queryPublicCategoryBySlug(slug, page),
        SUPABASE_QUERY_TIMEOUT_MS,
        'queryPublicCategoryBySlug'
      )
      return { success: true, data: data as T }
    }
    if (pathOnly === '/public/tags') {
      const data = await withTimeout(
        pub.queryPublicTags(),
        SUPABASE_QUERY_TIMEOUT_MS,
        'queryPublicTags'
      )
      return { success: true, data: data as T }
    }
    if (pathOnly === '/public/sitemap-entries') {
      const data = await withTimeout(
        pub.querySitemapEntries(),
        SUPABASE_QUERY_TIMEOUT_MS,
        'querySitemapEntries'
      )
      return { success: true, data: data as T }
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

export const fetchPublicWebsiteImages = cache(
  async (): Promise<WebsiteImageMap> => {
    if (!isBackendConfiguredForRuntime()) {
      return {}
    }
    try {
      const images = await getCachedWebsiteImages()
      if (images && Object.keys(images).length > 0) {
        lastKnownWebsiteImages = images
      }
      return images
    } catch (error) {
      console.error(
        '[fetchPublicWebsiteImages] Failed:',
        error instanceof Error ? error.message : error
      )
      return lastKnownWebsiteImages
    }
  }
)
