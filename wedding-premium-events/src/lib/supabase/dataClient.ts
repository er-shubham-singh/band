import { createClient as createSupabaseJsClient, type SupabaseClient } from '@supabase/supabase-js'
import type { NextRequest } from 'next/server'
import { createClient as createServerCookieClient } from './server'
import { HttpError, toSlug } from '../contentProcessor'
import type {
  AdminUser,
  BlogPost,
  Category,
  MediaAsset,
  SiteSettings,
  Tag,
} from '../api'
import type { WebsiteImageRecord } from '../websiteImages'

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  const secretKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    ''

  if (!url || !publishableKey) {
    throw new HttpError(
      503,
      'Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) are not configured.'
    )
  }

  return { url, publishableKey, secretKey }
}

export async function getPublicSupabaseClient(extraHeaders?: Record<string, string>) {
  const { url, publishableKey } = getSupabaseEnv()
  return createSupabaseJsClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(extraHeaders ? { global: { headers: extraHeaders } } : {}),
  })
}

export function getOptionalServiceClient(): SupabaseClient | null {
  const { url, secretKey } = getSupabaseEnv()
  if (!secretKey) return null
  return createSupabaseJsClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export async function getRequestSupabaseClient(request?: NextRequest) {
  const authHeader = request?.headers.get('authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const { url, publishableKey } = getSupabaseEnv()
    return createSupabaseJsClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: authHeader } },
    })
  }
  return createServerCookieClient()
}

export async function requireAdminContext(request: NextRequest): Promise<{
  supabase: SupabaseClient
  admin: AdminUser
}> {
  const supabase = await getRequestSupabaseClient(request)
  const { data: userData, error: userErr } = await supabase.auth.getUser()

  if (userErr || !userData?.user) {
    throw new HttpError(401, 'Unauthorized access')
  }

  const dbClient = getOptionalServiceClient() || supabase
  const { data: adminRow, error: adminErr } = await dbClient
    .from('admin_users')
    .select('*')
    .eq('id', userData.user.id)
    .maybeSingle()

  if (adminErr) {
    if (adminErr.code === 'PGRST205') {
      throw new HttpError(
        503,
        'Supabase tables are not initialized yet. Please run supabase/schema.sql in your Supabase SQL Editor.'
      )
    }
    throw new HttpError(500, adminErr.message)
  }

  if (!adminRow || !adminRow.is_active || !['admin', 'editor'].includes(adminRow.role)) {
    throw new HttpError(403, 'Forbidden: admin privileges required')
  }

  return {
    supabase: dbClient,
    admin: {
      _id: adminRow.id,
      name: adminRow.name,
      email: adminRow.email,
      role: adminRow.role,
      title: adminRow.title,
      bio: adminRow.bio,
      avatarUrl: adminRow.avatar_url,
    },
  }
}

export function handleSupabaseDbError(error: { code?: string; message?: string } | null): never {
  if (error?.code === 'PGRST205') {
    throw new HttpError(
      503,
      'Supabase database schema is not installed yet. Run supabase/schema.sql in Supabase Dashboard -> SQL Editor.'
    )
  }
  throw new HttpError(500, error?.message || 'Database query failed')
}

export async function generateUniqueSlug(
  supabase: SupabaseClient,
  table: 'blog_posts' | 'categories' | 'tags',
  rawInput: string,
  excludeId?: string
): Promise<string> {
  const base = toSlug(rawInput) || `item-${Date.now()}`
  let candidate = base
  let counter = 1

  while (true) {
    let query = supabase.from(table).select('id').eq('slug', candidate)
    if (excludeId) {
      query = query.neq('id', excludeId)
    }
    const { data, error } = await query.maybeSingle()
    if (error) handleSupabaseDbError(error)
    if (!data) return candidate
    counter += 1
    candidate = `${base}-${counter}`
  }
}

// -----------------------------------------------------------------------------
// DTO Mappers (Postgres snake_case -> existing Frontend camelCase interfaces)
// -----------------------------------------------------------------------------

export function mapCategoryRow(row: Record<string, unknown>, postCount?: number): Category {
  return {
    _id: String(row.id),
    name: String(row.name || ''),
    slug: String(row.slug || ''),
    description: String(row.description || ''),
    seoTitle: String(row.seo_title || ''),
    seoDescription: String(row.seo_description || ''),
    coverImage: String(row.cover_image || ''),
    sortOrder: Number(row.sort_order ?? 0),
    ...(postCount !== undefined ? { postCount } : {}),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  }
}

export function mapTagRow(row: Record<string, unknown>, postCount?: number): Tag {
  return {
    _id: String(row.id),
    name: String(row.name || ''),
    slug: String(row.slug || ''),
    description: String(row.description || ''),
    ...(postCount !== undefined ? { postCount } : {}),
  }
}

export function mapMediaRow(row: Record<string, unknown>): MediaAsset {
  return {
    _id: String(row.id),
    filename: String(row.filename || ''),
    originalName: String(row.original_name || ''),
    mimeType: String(row.mime_type || ''),
    size: Number(row.size ?? 0),
    width: row.width !== null && row.width !== undefined ? Number(row.width) : null,
    height: row.height !== null && row.height !== undefined ? Number(row.height) : null,
    altText: String(row.alt_text || ''),
    caption: String(row.caption || ''),
    storageProvider: (row.storage_provider as MediaAsset['storageProvider']) || 'cloudinary',
    url: String(row.url || ''),
    createdAt: row.created_at ? String(row.created_at) : undefined,
  }
}

export function mapSettingsRow(row: Record<string, unknown>): SiteSettings {
  return {
    _id: String(row.id),
    siteName: String(row.site_name || 'Great Popular Band'),
    siteUrl: String(row.site_url || 'https://www.greatpopularband.com'),
    blogTitle: String(row.blog_title || ''),
    blogDescription: String(row.blog_description || ''),
    defaultMetaTitle: String(row.default_meta_title || ''),
    defaultMetaDescription: String(row.default_meta_description || ''),
    defaultKeywords: Array.isArray(row.default_keywords)
      ? (row.default_keywords as string[])
      : [],
    defaultOgImage: String(row.default_og_image || ''),
    twitterHandle: String(row.twitter_handle || ''),
    organizationName: String(row.organization_name || 'Great Popular Band'),
    organizationLogo: String(row.organization_logo || '/image.png'),
    contactPhone: String(row.contact_phone || '+91 86309 20806'),
    contactEmail: String(row.contact_email || 'greatpopularbanddehradun@gmail.com'),
    postsPerPage: Number(row.posts_per_page ?? 9),
    robotsIndexSite: row.robots_index_site !== false,
  }
}

export function mapWebsiteImageRow(row: Record<string, unknown>): WebsiteImageRecord {
  const focal = (row.focal_point as { x?: number; y?: number } | null) || { x: 50, y: 50 }
  return {
    _id: String(row.id),
    imageKey: String(row.image_key || ''),
    imageName: String(row.image_name || ''),
    pageName: row.page_name as WebsiteImageRecord['pageName'],
    sectionName: String(row.section_name || ''),
    previewPath: String(row.preview_path || '/'),
    imageType: String(row.image_type || ''),
    desktopImageUrl: String(row.desktop_image_url || ''),
    mobileImageUrl: String(row.mobile_image_url || ''),
    altText: String(row.alt_text || ''),
    caption: String(row.caption || ''),
    width: row.width !== null && row.width !== undefined ? Number(row.width) : null,
    height: row.height !== null && row.height !== undefined ? Number(row.height) : null,
    format: String(row.format || 'JPG'),
    objectFit: (row.object_fit as WebsiteImageRecord['objectFit']) || 'cover',
    objectPosition: String(row.object_position || 'center center'),
    focalPoint: { x: Number(focal.x ?? 50), y: Number(focal.y ?? 50) },
    status: (row.status as WebsiteImageRecord['status']) || 'published',
    draft: (row.draft as WebsiteImageRecord['draft']) || null,
    history: Array.isArray(row.history)
      ? (row.history as WebsiteImageRecord['history'])
      : [],
    lastPublishedAt: row.last_published_at ? String(row.last_published_at) : undefined,
    updatedByName: row.updated_by_name ? String(row.updated_by_name) : undefined,
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  }
}

export function mapBlogRow(
  row: Record<string, unknown>,
  categoriesMap: Map<string, Category>,
  tagsMap: Map<string, Tag>,
  options: { includeContent?: boolean; includePreviewToken?: boolean } = {}
): BlogPost {
  const catId = row.category_id ? String(row.category_id) : null
  const tagIds = Array.isArray(row.tag_ids) ? (row.tag_ids as string[]) : []
  const now = new Date()
  const rawStatus = String(row.status || 'draft') as BlogPost['status']
  const scheduledFor = row.scheduled_for ? String(row.scheduled_for) : null
  const effectiveStatus: BlogPost['status'] =
    rawStatus === 'scheduled' && scheduledFor && new Date(scheduledFor) <= now
      ? 'published'
      : rawStatus

  return {
    _id: String(row.id),
    title: String(row.title || ''),
    slug: String(row.slug || ''),
    excerpt: String(row.excerpt || ''),
    ...(options.includeContent
      ? {
          contentHtml: String(row.content_html || ''),
          contentJson: row.content_json ?? null,
        }
      : {}),
    featuredImage: (row.featured_image as BlogPost['featuredImage']) || {
      url: '',
      alt: '',
      caption: '',
      mediaId: null,
    },
    category: catId ? categoriesMap.get(catId) ?? null : null,
    tags: tagIds.map((id) => tagsMap.get(String(id))).filter((t): t is Tag => Boolean(t)),
    authorName: String(row.author_name || 'Great Popular Band Editorial'),
    authorRole: String(row.author_role || 'Royal Baraat Specialists'),
    authorBio: String(row.author_bio || ''),
    status: effectiveStatus,
    publishedAt:
      effectiveStatus === 'published'
        ? String(row.published_at || scheduledFor || row.created_at || '')
        : row.published_at
        ? String(row.published_at)
        : null,
    scheduledFor: effectiveStatus === 'scheduled' ? scheduledFor : null,
    isFeatured: Boolean(row.is_featured),
    readingTimeMinutes: Number(row.reading_time_minutes ?? 1),
    wordCount: Number(row.word_count ?? 0),
    headings: Array.isArray(row.headings)
      ? (row.headings as BlogPost['headings'])
      : [],
    seo: (row.seo as BlogPost['seo']) || {},
    ...(options.includePreviewToken && row.preview_token
      ? { previewToken: String(row.preview_token) }
      : {}),
    viewsCount: Number(row.views_count ?? 0),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  }
}
