import crypto from 'crypto'
import type { NextRequest } from 'next/server'
import {
  generateUniqueSlug,
  handleSupabaseDbError,
  mapBlogRow,
  requireAdminContext,
} from '../dataClient'
import { loadTaxonomyMaps } from './public'
import { HttpError, processArticleHtml } from '../../contentProcessor'

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isUuid(val?: string | null): val is string {
  return Boolean(val && UUID_REGEX.test(val))
}

function resolveStatusDates(
  status: string,
  scheduledForInput?: string | null,
  existingPublishedAt?: string | null
) {
  const now = new Date()

  if (status === 'published') {
    return {
      status: 'published',
      published_at: existingPublishedAt || now.toISOString(),
      scheduled_for: null,
    }
  }

  if (status === 'scheduled') {
    const parsedDate = scheduledForInput ? new Date(scheduledForInput) : null
    if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
      throw new HttpError(400, 'A valid future scheduled date/time is required')
    }
    if (parsedDate <= now) {
      return {
        status: 'published',
        published_at: parsedDate.toISOString(),
        scheduled_for: null,
      }
    }
    return {
      status: 'scheduled',
      published_at: null,
      scheduled_for: parsedDate.toISOString(),
    }
  }

  if (status === 'unpublished') {
    return {
      status: 'unpublished',
      published_at: existingPublishedAt || null,
      scheduled_for: null,
    }
  }

  return {
    status: 'draft',
    published_at: null,
    scheduled_for: null,
  }
}

export async function handleDashboardStats(request: NextRequest) {
  const { supabase } = await requireAdminContext(request)
  const { categoriesMap, tagsMap } = await loadTaxonomyMaps(supabase)

  const [postsRes, catCountRes, tagCountRes, mediaCountRes] = await Promise.all([
    supabase
      .from('blog_posts')
      .select(
        'id, title, slug, status, published_at, scheduled_for, updated_at, views_count, is_featured, category_id, tag_ids'
      )
      .order('updated_at', { ascending: false }),
    supabase.from('categories').select('id', { count: 'exact', head: true }),
    supabase.from('tags').select('id', { count: 'exact', head: true }),
    supabase.from('media_assets').select('id', { count: 'exact', head: true }),
  ])

  if (postsRes.error) handleSupabaseDbError(postsRes.error)
  const allPosts = (postsRes.data || []).map((r) =>
    mapBlogRow(r, categoriesMap, tagsMap)
  )

  const counts = {
    totalPosts: allPosts.length,
    publishedPosts: allPosts.filter((p) => p.status === 'published').length,
    draftPosts: allPosts.filter((p) => p.status === 'draft').length,
    scheduledPosts: allPosts.filter((p) => p.status === 'scheduled').length,
    unpublishedPosts: allPosts.filter((p) => p.status === 'unpublished').length,
    totalCategories: catCountRes.count || 0,
    totalTags: tagCountRes.count || 0,
    totalMedia: mediaCountRes.count || 0,
  }

  const recentPosts = allPosts.slice(0, 6)
  const topPosts = allPosts
    .filter((p) => p.status === 'published')
    .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
    .slice(0, 5)

  return {
    status: 200,
    body: {
      success: true,
      data: { counts, recentPosts, topPosts },
      message: 'Dashboard statistics retrieved',
    },
  }
}

export async function handleListAdminBlogs(request: NextRequest) {
  const { supabase } = await requireAdminContext(request)
  const { categoriesMap, tagsMap } = await loadTaxonomyMaps(supabase)
  const sp = request.nextUrl.searchParams

  const page = Math.max(1, Number(sp.get('page')) || 1)
  const limit = Math.min(50, Math.max(1, Number(sp.get('limit')) || 15))
  const status = sp.get('status')?.trim() || ''
  const category = sp.get('category')?.trim() || ''
  const q = sp.get('q')?.trim().toLowerCase() || ''

  const { data: rows, error } = await supabase
    .from('blog_posts')
    .select(
      'id, title, slug, excerpt, featured_image, category_id, tag_ids, author_name, author_role, author_bio, status, published_at, scheduled_for, is_featured, reading_time_minutes, word_count, headings, seo, preview_token, views_count, created_at, updated_at'
    )
    .order('updated_at', { ascending: false })

  if (error) handleSupabaseDbError(error)

  let mapped = (rows || []).map((r) =>
    mapBlogRow(r, categoriesMap, tagsMap, { includePreviewToken: true })
  )

  if (status && status !== 'all') {
    mapped = mapped.filter((p) => p.status === status)
  }
  if (category && isUuid(category)) {
    mapped = mapped.filter((p) => p.category?._id === category)
  }
  if (q) {
    mapped = mapped.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.excerpt || '').toLowerCase().includes(q)
    )
  }

  const total = mapped.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const posts = mapped.slice((page - 1) * limit, page * limit)

  return {
    status: 200,
    body: {
      success: true,
      data: {
        posts,
        pagination: { page, limit, total, totalPages },
      },
      message: 'Admin blogs retrieved',
    },
  }
}

export async function handleGetAdminBlog(request: NextRequest, id: string) {
  if (!isUuid(id)) throw new HttpError(400, 'Invalid blog ID')
  const { supabase } = await requireAdminContext(request)
  const { categoriesMap, tagsMap } = await loadTaxonomyMaps(supabase)

  const { data: row, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) handleSupabaseDbError(error)
  if (!row) throw new HttpError(404, 'Blog post not found')

  return {
    status: 200,
    body: {
      success: true,
      data: {
        post: mapBlogRow(row, categoriesMap, tagsMap, {
          includeContent: true,
          includePreviewToken: true,
        }),
      },
      message: 'Blog retrieved',
    },
  }
}

export async function handleCreateAdminBlog(request: NextRequest) {
  const { supabase, admin } = await requireAdminContext(request)
  const body = await request.json().catch(() => ({}))

  const title = String(body?.title || '').trim()
  if (title.length < 3 || title.length > 200) {
    throw new HttpError(400, 'Title must be between 3 and 200 characters')
  }

  const slug = await generateUniqueSlug(
    supabase,
    'blog_posts',
    String(body?.slug || title)
  )
  const processed = processArticleHtml(String(body?.contentHtml || ''))
  const statusDates = resolveStatusDates(
    String(body?.status || 'draft'),
    body?.scheduledFor
  )

  const tagIds = Array.isArray(body?.tags)
    ? (body.tags as string[]).filter((t) => isUuid(t))
    : []

  const { data: inserted, error } = await supabase
    .from('blog_posts')
    .insert({
      title,
      slug,
      excerpt: String(body?.excerpt || '').trim().slice(0, 600),
      content_html: processed.contentHtml,
      content_json: body?.contentJson ?? null,
      headings: processed.headings,
      word_count: processed.wordCount,
      reading_time_minutes: processed.readingTimeMinutes,
      featured_image: {
        url: String(body?.featuredImage?.url || '').trim(),
        alt: String(body?.featuredImage?.alt || '').trim(),
        caption: String(body?.featuredImage?.caption || '').trim(),
        mediaId: isUuid(body?.featuredImage?.mediaId)
          ? body.featuredImage.mediaId
          : null,
      },
      category_id: isUuid(body?.category) ? body.category : null,
      tag_ids: tagIds,
      author_id: admin._id,
      author_name: String(body?.authorName || admin.name).trim(),
      author_role: String(body?.authorRole || admin.title || 'Royal Baraat Specialists').trim(),
      author_bio: String(body?.authorBio || admin.bio || '').trim(),
      status: statusDates.status,
      published_at: statusDates.published_at,
      scheduled_for: statusDates.scheduled_for,
      is_featured: Boolean(body?.isFeatured),
      seo: {
        ...(body?.seo || {}),
        keywords: Array.isArray(body?.seo?.keywords)
          ? (body.seo.keywords as string[]).map((k) => k.trim()).filter(Boolean)
          : [],
      },
      preview_token: crypto.randomBytes(24).toString('hex'),
      created_by: admin._id,
      updated_by: admin._id,
    })
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  const { categoriesMap, tagsMap } = await loadTaxonomyMaps(supabase)
  return {
    status: 201,
    body: {
      success: true,
      data: {
        post: mapBlogRow(inserted, categoriesMap, tagsMap, {
          includeContent: true,
          includePreviewToken: true,
        }),
      },
      message: 'Blog created successfully',
    },
  }
}

export async function handleUpdateAdminBlog(request: NextRequest, id: string) {
  if (!isUuid(id)) throw new HttpError(400, 'Invalid blog ID')
  const { supabase, admin } = await requireAdminContext(request)
  const body = await request.json().catch(() => ({}))

  const { data: existing, error: fetchErr } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (fetchErr) handleSupabaseDbError(fetchErr)
  if (!existing) throw new HttpError(404, 'Blog post not found')

  const title = String(body?.title || '').trim()
  if (title.length < 3 || title.length > 200) {
    throw new HttpError(400, 'Title must be between 3 and 200 characters')
  }

  const slug = await generateUniqueSlug(
    supabase,
    'blog_posts',
    String(body?.slug || title),
    id
  )
  const processed = processArticleHtml(String(body?.contentHtml || ''))
  const statusDates = resolveStatusDates(
    String(body?.status || existing.status),
    body?.scheduledFor,
    existing.published_at
  )
  const tagIds = Array.isArray(body?.tags)
    ? (body.tags as string[]).filter((t) => isUuid(t))
    : []

  const { data: updated, error } = await supabase
    .from('blog_posts')
    .update({
      title,
      slug,
      excerpt: String(body?.excerpt || '').trim().slice(0, 600),
      content_html: processed.contentHtml,
      content_json: body?.contentJson ?? null,
      headings: processed.headings,
      word_count: processed.wordCount,
      reading_time_minutes: processed.readingTimeMinutes,
      featured_image: {
        url: String(body?.featuredImage?.url || '').trim(),
        alt: String(body?.featuredImage?.alt || '').trim(),
        caption: String(body?.featuredImage?.caption || '').trim(),
        mediaId: isUuid(body?.featuredImage?.mediaId)
          ? body.featuredImage.mediaId
          : null,
      },
      category_id: isUuid(body?.category) ? body.category : null,
      tag_ids: tagIds,
      ...(body?.authorName !== undefined
        ? { author_name: String(body.authorName).trim() }
        : {}),
      ...(body?.authorRole !== undefined
        ? { author_role: String(body.authorRole).trim() }
        : {}),
      ...(body?.authorBio !== undefined
        ? { author_bio: String(body.authorBio).trim() }
        : {}),
      status: statusDates.status,
      published_at: statusDates.published_at,
      scheduled_for: statusDates.scheduled_for,
      is_featured: Boolean(body?.isFeatured),
      seo: {
        ...(body?.seo || {}),
        keywords: Array.isArray(body?.seo?.keywords)
          ? (body.seo.keywords as string[]).map((k) => k.trim()).filter(Boolean)
          : [],
      },
      preview_token:
        existing.preview_token || crypto.randomBytes(24).toString('hex'),
      updated_by: admin._id,
    })
    .eq('id', id)
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  const { categoriesMap, tagsMap } = await loadTaxonomyMaps(supabase)
  return {
    status: 200,
    body: {
      success: true,
      data: {
        post: mapBlogRow(updated, categoriesMap, tagsMap, {
          includeContent: true,
          includePreviewToken: true,
        }),
      },
      message: 'Blog updated successfully',
    },
  }
}

export async function handleUpdateBlogStatus(request: NextRequest, id: string) {
  if (!isUuid(id)) throw new HttpError(400, 'Invalid blog ID')
  const { supabase, admin } = await requireAdminContext(request)
  const body = await request.json().catch(() => ({}))

  const nextStatus = String(body?.status || '')
  if (!['draft', 'published', 'scheduled', 'unpublished'].includes(nextStatus)) {
    throw new HttpError(400, 'Invalid status payload')
  }

  const { data: existing, error: fetchErr } = await supabase
    .from('blog_posts')
    .select('id, published_at')
    .eq('id', id)
    .maybeSingle()

  if (fetchErr) handleSupabaseDbError(fetchErr)
  if (!existing) throw new HttpError(404, 'Blog post not found')

  const statusDates = resolveStatusDates(
    nextStatus,
    body?.scheduledFor,
    existing.published_at
  )

  const { data: updated, error } = await supabase
    .from('blog_posts')
    .update({
      status: statusDates.status,
      published_at: statusDates.published_at,
      scheduled_for: statusDates.scheduled_for,
      updated_by: admin._id,
    })
    .eq('id', id)
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  const { categoriesMap, tagsMap } = await loadTaxonomyMaps(supabase)
  return {
    status: 200,
    body: {
      success: true,
      data: {
        post: mapBlogRow(updated, categoriesMap, tagsMap, {
          includePreviewToken: true,
        }),
      },
      message: 'Blog status updated',
    },
  }
}

export async function handleDuplicateBlog(request: NextRequest, id: string) {
  if (!isUuid(id)) throw new HttpError(400, 'Invalid blog ID')
  const { supabase, admin } = await requireAdminContext(request)

  const { data: source, error: fetchErr } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (fetchErr) handleSupabaseDbError(fetchErr)
  if (!source) throw new HttpError(404, 'Blog post not found')

  const copySlug = await generateUniqueSlug(
    supabase,
    'blog_posts',
    `${source.slug}-copy`
  )
  const seo = { ...(source.seo || {}), canonicalUrl: '' }

  const { data: duplicated, error } = await supabase
    .from('blog_posts')
    .insert({
      title: `${source.title} (Copy)`,
      slug: copySlug,
      excerpt: source.excerpt,
      content_html: source.content_html,
      content_json: source.content_json,
      headings: source.headings,
      word_count: source.word_count,
      reading_time_minutes: source.reading_time_minutes,
      featured_image: source.featured_image,
      category_id: source.category_id,
      tag_ids: source.tag_ids,
      author_id: admin._id,
      author_name: source.author_name,
      author_role: source.author_role,
      author_bio: source.author_bio,
      status: 'draft',
      published_at: null,
      scheduled_for: null,
      is_featured: false,
      seo,
      preview_token: crypto.randomBytes(24).toString('hex'),
      created_by: admin._id,
      updated_by: admin._id,
    })
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  const { categoriesMap, tagsMap } = await loadTaxonomyMaps(supabase)
  return {
    status: 201,
    body: {
      success: true,
      data: {
        post: mapBlogRow(duplicated, categoriesMap, tagsMap, {
          includePreviewToken: true,
        }),
      },
      message: 'Blog duplicated as draft',
    },
  }
}

export async function handleDeleteAdminBlog(request: NextRequest, id: string) {
  if (!isUuid(id)) throw new HttpError(400, 'Invalid blog ID')
  const { supabase } = await requireAdminContext(request)

  const { data, error } = await supabase
    .from('blog_posts')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) handleSupabaseDbError(error)
  if (!data) throw new HttpError(404, 'Blog post not found')

  return {
    status: 200,
    body: {
      success: true,
      data: {},
      message: 'Blog deleted successfully',
    },
  }
}
