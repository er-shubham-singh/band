export interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  seoTitle?: string
  seoDescription?: string
  coverImage?: string
  sortOrder?: number
  postCount?: number
  updatedAt?: string
}

export interface Tag {
  _id: string
  name: string
  slug: string
  description?: string
  postCount?: number
}

export interface HeadingItem {
  id: string
  text: string
  level: 1 | 2 | 3 | 4
}

export interface SeoFields {
  metaTitle?: string
  metaDescription?: string
  focusKeyword?: string
  keywords?: string[]
  canonicalUrl?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  twitterTitle?: string
  twitterDescription?: string
  twitterImage?: string
  noIndex?: boolean
  noFollow?: boolean
}

export interface BlogPost {
  _id: string
  title: string
  slug: string
  excerpt?: string
  contentHtml?: string
  contentJson?: unknown
  featuredImage?: {
    url?: string
    alt?: string
    caption?: string
    mediaId?: string | null
  }
  category?: Category | null
  tags?: Tag[]
  authorName?: string
  authorRole?: string
  authorBio?: string
  status: 'draft' | 'published' | 'scheduled' | 'unpublished'
  publishedAt?: string | null
  scheduledFor?: string | null
  isFeatured?: boolean
  readingTimeMinutes?: number
  wordCount?: number
  headings?: HeadingItem[]
  seo?: SeoFields
  previewToken?: string
  viewsCount?: number
  createdAt?: string
  updatedAt?: string
}

export interface MediaAsset {
  _id: string
  filename: string
  originalName: string
  mimeType: string
  size: number
  width?: number | null
  height?: number | null
  altText?: string
  caption?: string
  storageProvider: 'cloudinary' | 'gridfs'
  url: string
  createdAt?: string
}

export interface SiteSettings {
  _id?: string
  siteName: string
  siteUrl: string
  blogTitle: string
  blogDescription: string
  defaultMetaTitle: string
  defaultMetaDescription: string
  defaultKeywords: string[]
  defaultOgImage: string
  twitterHandle: string
  organizationName: string
  organizationLogo: string
  contactPhone: string
  contactEmail: string
  postsPerPage: number
  robotsIndexSite: boolean
}

export interface AdminUser {
  _id: string
  name: string
  email: string
  role: 'admin' | 'editor'
  title?: string
  bio?: string
  avatarUrl?: string
}

export interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
}

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') ||
    'https://www.greatpopularband.com'
  )
}

export function getBackendApiUrl(): string {
  const raw = process.env.BACKEND_API_URL?.trim() || 'http://localhost:5000'
  return raw.replace(/\/+$/, '').replace(/\/api$/, '')
}

export function isBackendConfiguredForRuntime(): boolean {
  const url = process.env.BACKEND_API_URL?.trim()
  const isRemoteProd =
    process.env.VERCEL === '1' ||
    (process.env.NODE_ENV === 'production' &&
      Boolean(process.env.NEXT_PUBLIC_SITE_URL) &&
      !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(
        process.env.NEXT_PUBLIC_SITE_URL || ''
      ))

  if (!isRemoteProd) {
    return true
  }
  if (!url) return false
  return !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url)
}

export function resolveMediaUrl(url?: string): string {
  if (!url) return 'https://cdn.corenexis.com/files/c/6192992720.jpg'
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')) {
    return url
  }
  return `/${url}`
}

export async function serverFetchPublic<T>(
  endpoint: string
): Promise<{ success: boolean; data: T | null }> {
  if (!isBackendConfiguredForRuntime()) {
    console.error(
      `[serverFetchPublic] BACKEND_API_URL is not configured for production (skipping ${endpoint})`
    )
    return { success: false, data: null }
  }
  try {
    const res = await fetch(`${getBackendApiUrl()}/api${endpoint}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) {
      console.error(
        `[serverFetchPublic] ${endpoint} returned HTTP ${res.status}`
      )
      return { success: false, data: null }
    }
    const json = await res.json()
    return { success: Boolean(json?.success), data: (json?.data as T) ?? null }
  } catch (error) {
    console.error(
      `[serverFetchPublic] Failed to fetch ${endpoint}:`,
      error instanceof Error ? error.message : error
    )
    return { success: false, data: null }
  }
}

export async function clientApiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data: T; message: string }> {
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData

  const headers = new Headers(options.headers || {})
  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`/api/backend${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  const json = await response.json().catch(() => ({
    success: false,
    message: 'Invalid server response',
    data: null,
  }))

  if (!response.ok || json.success === false) {
    throw new Error(json.message || `Request failed (${response.status})`)
  }

  return json
}
