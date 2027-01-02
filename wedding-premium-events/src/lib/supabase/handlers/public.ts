import type { SupabaseClient } from '@supabase/supabase-js'
import {
  getOptionalServiceClient,
  getPublicSupabaseClient,
  handleSupabaseDbError,
  mapBlogRow,
  mapCategoryRow,
  mapSettingsRow,
  mapTagRow,
} from '../dataClient'
import { HttpError } from '../../contentProcessor'
import type { Category, SiteSettings, Tag } from '../../api'
import type { WebsiteImageMap } from '../../websiteImages'

export async function loadTaxonomyMaps(supabase: SupabaseClient): Promise<{
  categories: Category[]
  tags: Tag[]
  categoriesMap: Map<string, Category>
  tagsMap: Map<string, Tag>
}> {
  const [catRes, tagRes] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    supabase.from('tags').select('*').order('name', { ascending: true }),
  ])

  if (catRes.error) handleSupabaseDbError(catRes.error)
  if (tagRes.error) handleSupabaseDbError(tagRes.error)

  const categories = (catRes.data || []).map((r) => mapCategoryRow(r))
  const tags = (tagRes.data || []).map((r) => mapTagRow(r))
  const categoriesMap = new Map(categories.map((c) => [c._id, c]))
  const tagsMap = new Map(tags.map((t) => [t._id, t]))

  return { categories, tags, categoriesMap, tagsMap }
}

export async function queryPublicSettings(): Promise<{ settings: SiteSettings }> {
  const supabase = getOptionalServiceClient() || (await getPublicSupabaseClient())
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('key', 'global')
    .maybeSingle()

  if (error && error.code !== 'PGRST205') {
    handleSupabaseDbError(error)
  }

  if (!data) {
    return {
      settings: {
        siteName: 'Great Popular Band',
        siteUrl: 'https://www.greatpopularband.com',
        blogTitle: 'Royal Baraat & Wedding Celebrations Journal',
        blogDescription:
          'Expert wedding Baraat guides, Punjabi Dhol traditions, DJ on Wheels ideas, vintage car entries, and royal celebration inspiration from Great Popular Band.',
        defaultMetaTitle:
          'Great Popular Band Blog | Royal Wedding Baraat & Event Guides',
        defaultMetaDescription:
          'Discover wedding procession tips, Punjabi Dhol inspiration, royal baggi arrival ideas, and Baraat planning guides by Great Popular Band.',
        defaultKeywords: [
          'Indian wedding band',
          'baraat band Dehradun',
          'Punjabi dhol wedding',
          'DJ on wheels',
          'royal baggi wedding entry',
          'vintage car baraat',
        ],
        defaultOgImage: '/band/eight.jpg',
        twitterHandle: '',
        organizationName: 'Great Popular Band',
        organizationLogo: '/image.png',
        contactPhone: '+91 86309 20806',
        contactEmail: 'greatpopularbanddehradun@gmail.com',
        postsPerPage: 9,
        robotsIndexSite: true,
      },
    }
  }

  return { settings: mapSettingsRow(data) }
}

function isPostPubliclyLive(row: Record<string, unknown>, nowIso: string): boolean {
  if (row.status === 'published') return true
  if (row.status === 'scheduled' && row.scheduled_for) {
    return String(row.scheduled_for) <= nowIso
  }
  return false
}

export async function queryPublicBlogs(params: URLSearchParams) {
  const supabase = getOptionalServiceClient() || (await getPublicSupabaseClient())

  const page = Math.max(1, Number(params.get('page')) || 1)
  const explicitLimit = Number(params.get('limit'))
  const q = params.get('q')?.trim().toLowerCase() || ''
  const categorySlug = params.get('category')?.trim() || ''
  const tagSlug = params.get('tag')?.trim() || ''
  const nowIso = new Date().toISOString()

  const selectCols = [
    'id',
    'title',
    'slug',
    'excerpt',
    'featured_image',
    'category_id',
    'author_name',
    'status',
    'published_at',
    'scheduled_for',
    'is_featured',
    'reading_time_minutes',
    'created_at',
    ...(tagSlug ? ['tag_ids'] : []),
    ...(q ? ['seo'] : []),
  ].join(', ')

  const [settingsRes, catRes, tagRes, postsRes] = await Promise.all([
    queryPublicSettings(),
    supabase
      .from('categories')
      .select('id, name, slug, description, seo_title, seo_description, cover_image, sort_order, updated_at')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    tagSlug
      ? supabase.from('tags').select('id, name, slug, description').order('name', { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    supabase
      .from('blog_posts')
      .select(selectCols)
      .or(`status.eq.published,and(status.eq.scheduled,scheduled_for.lte.${nowIso})`)
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false }),
  ])

  if (catRes.error) handleSupabaseDbError(catRes.error)
  if (tagRes.error) handleSupabaseDbError(tagRes.error)
  if (postsRes.error) handleSupabaseDbError(postsRes.error)

  const settings = settingsRes.settings
  const limit = Math.min(
    24,
    Math.max(1, explicitLimit || settings.postsPerPage || 9)
  )

  const categories = (catRes.data || []).map((r) => mapCategoryRow(r))
  const categoriesMap = new Map(categories.map((c) => [c._id, c]))
  const tagsMap = new Map(
    (tagRes.data || []).map((r) => {
      const t = mapTagRow(r)
      return [t._id, t] as const
    })
  )

  const rawRows = (postsRes.data || []) as unknown as Array<Record<string, unknown>>
  const allLivePosts = rawRows
    .filter((r) => isPostPubliclyLive(r, nowIso))
    .map((r) => mapBlogRow(r, categoriesMap, tagsMap))
  const populatedCategoryIds = new Set(
    allLivePosts
      .map((p) => p.category?._id)
      .filter((id): id is string => Boolean(id))
  )
  const activeCategories = categories.filter((c) =>
    populatedCategoryIds.has(c._id)
  )

  let mapped = allLivePosts

  if (categorySlug && categorySlug !== 'all') {
    const cat = categories.find((c) => c.slug === categorySlug)
    if (!cat) {
      return {
        posts: [],
        featuredPost: null,
        categories: activeCategories,
        pagination: { page, limit, total: 0, totalPages: 1 },
      }
    }
    mapped = mapped.filter((p) => p.category?._id === cat._id)
  }

  if (tagSlug) {
    mapped = mapped.filter((p) => p.tags?.some((t) => t.slug === tagSlug))
  }

  if (q) {
    mapped = mapped.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.excerpt || '').toLowerCase().includes(q) ||
        (p.seo?.keywords || []).some((k) => k.toLowerCase().includes(q))
    )
  }

  const total = mapped.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const paged = mapped.slice((page - 1) * limit, page * limit)
  const featuredPost =
    !q && !categorySlug && !tagSlug && page === 1
      ? mapped.find((p) => p.isFeatured) || null
      : null

  return {
    posts: paged,
    featuredPost,
    categories: activeCategories,
    pagination: { page, limit, total, totalPages },
  }
}

export async function queryPublicBlogBySlug(slug: string, previewToken?: string) {
  const supabase =
    getOptionalServiceClient() ||
    (await getPublicSupabaseClient(
      previewToken ? { 'x-preview-token': previewToken } : undefined
    ))

  const { categoriesMap, tagsMap } = await loadTaxonomyMaps(supabase)

  const { data: postRow, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()

  if (error) handleSupabaseDbError(error)
  if (!postRow) {
    throw new HttpError(404, 'Article not found')
  }

  const nowIso = new Date().toISOString()
  const isLive = isPostPubliclyLive(postRow, nowIso)
  const isPreview =
    Boolean(previewToken) &&
    Boolean(postRow.preview_token) &&
    previewToken === postRow.preview_token

  if (!isLive && !isPreview) {
    throw new HttpError(404, 'Article not found')
  }

  if (!isPreview) {
    await supabase.rpc('increment_blog_views', { post_slug: slug })
  }

  const { data: otherRows } = await supabase
    .from('blog_posts')
    .select(
      'id, title, slug, excerpt, featured_image, category_id, tag_ids, author_name, author_role, author_bio, status, published_at, scheduled_for, is_featured, reading_time_minutes, word_count, headings, seo, views_count, created_at, updated_at'
    )
    .neq('id', postRow.id)
    .or(`status.eq.published,and(status.eq.scheduled,scheduled_for.lte.${nowIso})`)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(12)

  const others = (otherRows || []).map((r) =>
    mapBlogRow(r, categoriesMap, tagsMap)
  )
  const sameCategory = postRow.category_id
    ? others.filter((p) => p.category?._id === String(postRow.category_id))
    : []
  const relatedIds = new Set(sameCategory.slice(0, 3).map((p) => p._id))
  const relatedPosts = [
    ...sameCategory.slice(0, 3),
    ...others.filter((p) => !relatedIds.has(p._id)),
  ].slice(0, 3)

  return {
    post: mapBlogRow(postRow, categoriesMap, tagsMap, { includeContent: true }),
    relatedPosts,
    isPreview,
  }
}

export async function queryPublicCategories() {
  const supabase = getOptionalServiceClient() || (await getPublicSupabaseClient())
  const { categories } = await loadTaxonomyMaps(supabase)
  const nowIso = new Date().toISOString()

  const { data: postCats } = await supabase
    .from('blog_posts')
    .select('category_id')
    .or(`status.eq.published,and(status.eq.scheduled,scheduled_for.lte.${nowIso})`)
    .not('category_id', 'is', null)

  const counts = new Map<string, number>()
  for (const r of postCats || []) {
    const cid = String(r.category_id)
    counts.set(cid, (counts.get(cid) || 0) + 1)
  }

  return {
    categories: categories.map((c) => ({
      ...c,
      postCount: counts.get(c._id) || 0,
    })),
  }
}

export async function queryPublicCategoryBySlug(slug: string, page = 1) {
  const supabase = getOptionalServiceClient() || (await getPublicSupabaseClient())
  const { settings } = await queryPublicSettings()
  const { categories, categoriesMap, tagsMap } = await loadTaxonomyMaps(supabase)

  const category = categories.find((c) => c.slug === slug)
  if (!category) {
    throw new HttpError(404, 'Category not found')
  }

  const limit = settings.postsPerPage || 9
  const nowIso = new Date().toISOString()

  const [{ data: rows, error }, { data: activeCatRows }] = await Promise.all([
    supabase
      .from('blog_posts')
      .select(
        'id, title, slug, excerpt, featured_image, category_id, tag_ids, author_name, author_role, author_bio, status, published_at, scheduled_for, is_featured, reading_time_minutes, word_count, headings, seo, views_count, created_at, updated_at'
      )
      .eq('category_id', category._id)
      .or(`status.eq.published,and(status.eq.scheduled,scheduled_for.lte.${nowIso})`)
      .order('published_at', { ascending: false, nullsFirst: false }),
    supabase
      .from('blog_posts')
      .select('category_id')
      .or(`status.eq.published,and(status.eq.scheduled,scheduled_for.lte.${nowIso})`)
      .not('category_id', 'is', null),
  ])

  if (error) handleSupabaseDbError(error)

  const populatedCategoryIds = new Set(
    (activeCatRows || []).map((r) => String(r.category_id))
  )
  const activeCategories = categories.filter((c) =>
    populatedCategoryIds.has(c._id)
  )

  const allPosts = (rows || []).map((r) => mapBlogRow(r, categoriesMap, tagsMap))
  const total = allPosts.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const posts = allPosts.slice((page - 1) * limit, page * limit)

  return {
    category,
    categories: activeCategories,
    posts,
    pagination: { page, limit, total, totalPages },
  }
}

export async function queryPublicTags() {
  const supabase = getOptionalServiceClient() || (await getPublicSupabaseClient())
  const { tags } = await loadTaxonomyMaps(supabase)
  return { tags }
}

export async function querySitemapEntries() {
  const supabase = getOptionalServiceClient() || (await getPublicSupabaseClient())
  const nowIso = new Date().toISOString()

  const { data: rows, error } = await supabase
    .from('blog_posts')
    .select('slug, updated_at, published_at, scheduled_for, category_id, seo')
    .or(`status.eq.published,and(status.eq.scheduled,scheduled_for.lte.${nowIso})`)
    .order('published_at', { ascending: false })

  if (error) handleSupabaseDbError(error)

  const indexablePosts = (rows || []).filter(
    (r) => !(r.seo as { noIndex?: boolean } | null)?.noIndex
  )
  const catIds = Array.from(
    new Set(
      indexablePosts
        .map((p) => p.category_id)
        .filter((id): id is string => Boolean(id))
    )
  )

  let categories: Array<{ slug: string; updatedAt?: string }> = []
  if (catIds.length > 0) {
    const { data: catRows } = await supabase
      .from('categories')
      .select('slug, updated_at')
      .in('id', catIds)
    categories = (catRows || []).map((c) => ({
      slug: String(c.slug),
      updatedAt: c.updated_at ? String(c.updated_at) : undefined,
    }))
  }

  return {
    posts: indexablePosts.map((p) => ({
      slug: String(p.slug),
      updatedAt: p.updated_at ? String(p.updated_at) : undefined,
      publishedAt: p.published_at
        ? String(p.published_at)
        : p.scheduled_for
        ? String(p.scheduled_for)
        : undefined,
    })),
    categories,
  }
}

export async function queryPublicWebsiteImagesMap(): Promise<WebsiteImageMap> {
  const supabase = getOptionalServiceClient() || (await getPublicSupabaseClient())
  const { data, error } = await supabase
    .from('website_images')
    .select(
      'image_key, desktop_image_url, mobile_image_url, alt_text, caption, width, height, object_fit, object_position, focal_point, last_published_at'
    )
    .neq('status', 'archived')
    .order('sort_order', { ascending: true })

  if (error) {
    if (error.code === 'PGRST205') return {}
    throw error
  }

  const images: WebsiteImageMap = {}
  for (const row of data || []) {
    const key = String(row.image_key)
    const focal = (row.focal_point as { x?: number; y?: number } | null) || {
      x: 50,
      y: 50,
    }
    images[key] = {
      imageKey: key,
      desktopImageUrl: String(row.desktop_image_url),
      mobileImageUrl: String(row.mobile_image_url || ''),
      altText: String(row.alt_text || ''),
      caption: String(row.caption || ''),
      width: row.width !== null && row.width !== undefined ? Number(row.width) : null,
      height:
        row.height !== null && row.height !== undefined ? Number(row.height) : null,
      objectFit:
        (row.object_fit as WebsiteImageMap[string]['objectFit']) || 'cover',
      objectPosition: String(row.object_position || 'center center'),
      focalPoint: { x: Number(focal.x ?? 50), y: Number(focal.y ?? 50) },
      lastPublishedAt: row.last_published_at
        ? String(row.last_published_at)
        : undefined,
    }
  }
  return images
}
