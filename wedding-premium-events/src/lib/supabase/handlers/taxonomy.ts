import type { NextRequest } from 'next/server'
import {
  generateUniqueSlug,
  handleSupabaseDbError,
  mapCategoryRow,
  mapTagRow,
  requireAdminContext,
} from '../dataClient'
import { HttpError } from '../../contentProcessor'

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function handleListCategories(request: NextRequest) {
  const { supabase } = await requireAdminContext(request)
  const [catRes, postsRes] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    supabase.from('blog_posts').select('category_id').not('category_id', 'is', null),
  ])

  if (catRes.error) handleSupabaseDbError(catRes.error)

  const countMap = new Map<string, number>()
  for (const r of postsRes.data || []) {
    const id = String(r.category_id)
    countMap.set(id, (countMap.get(id) || 0) + 1)
  }

  return {
    status: 200,
    body: {
      success: true,
      data: {
        categories: (catRes.data || []).map((c) =>
          mapCategoryRow(c, countMap.get(String(c.id)) || 0)
        ),
      },
      message: 'Categories retrieved',
    },
  }
}

export async function handleCreateCategory(request: NextRequest) {
  const { supabase } = await requireAdminContext(request)
  const body = await request.json().catch(() => ({}))
  const name = String(body?.name || '').trim()
  if (name.length < 2) throw new HttpError(400, 'Category name is required')

  const slug = await generateUniqueSlug(
    supabase,
    'categories',
    String(body?.slug || name)
  )

  const { data, error } = await supabase
    .from('categories')
    .insert({
      name: name.slice(0, 80),
      slug,
      description: String(body?.description || '').trim().slice(0, 500),
      seo_title: String(body?.seoTitle || '').trim().slice(0, 160),
      seo_description: String(body?.seoDescription || '').trim().slice(0, 320),
      cover_image: String(body?.coverImage || '').trim(),
      sort_order: Number(body?.sortOrder ?? 0) || 0,
    })
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  return {
    status: 201,
    body: {
      success: true,
      data: { category: mapCategoryRow(data) },
      message: 'Category created',
    },
  }
}

export async function handleUpdateCategory(request: NextRequest, id: string) {
  if (!UUID_REGEX.test(id)) throw new HttpError(400, 'Invalid category ID')
  const { supabase } = await requireAdminContext(request)
  const body = await request.json().catch(() => ({}))
  const name = String(body?.name || '').trim()
  if (name.length < 2) throw new HttpError(400, 'Category name is required')

  const slug = await generateUniqueSlug(
    supabase,
    'categories',
    String(body?.slug || name),
    id
  )

  const { data, error } = await supabase
    .from('categories')
    .update({
      name: name.slice(0, 80),
      slug,
      description: String(body?.description || '').trim().slice(0, 500),
      seo_title: String(body?.seoTitle || '').trim().slice(0, 160),
      seo_description: String(body?.seoDescription || '').trim().slice(0, 320),
      cover_image: String(body?.coverImage || '').trim(),
      sort_order: Number(body?.sortOrder ?? 0) || 0,
    })
    .eq('id', id)
    .select('*')
    .maybeSingle()

  if (error) handleSupabaseDbError(error)
  if (!data) throw new HttpError(404, 'Category not found')

  return {
    status: 200,
    body: {
      success: true,
      data: { category: mapCategoryRow(data) },
      message: 'Category updated',
    },
  }
}

export async function handleDeleteCategory(request: NextRequest, id: string) {
  if (!UUID_REGEX.test(id)) throw new HttpError(400, 'Invalid category ID')
  const { supabase } = await requireAdminContext(request)

  const { data, error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) handleSupabaseDbError(error)
  if (!data) throw new HttpError(404, 'Category not found')

  return {
    status: 200,
    body: { success: true, data: {}, message: 'Category deleted' },
  }
}

export async function handleListTags(request: NextRequest) {
  const { supabase } = await requireAdminContext(request)
  const [tagRes, postsRes] = await Promise.all([
    supabase.from('tags').select('*').order('name', { ascending: true }),
    supabase.from('blog_posts').select('tag_ids'),
  ])

  if (tagRes.error) handleSupabaseDbError(tagRes.error)

  const countMap = new Map<string, number>()
  for (const r of postsRes.data || []) {
    const ids = Array.isArray(r.tag_ids) ? (r.tag_ids as string[]) : []
    for (const tid of ids) {
      countMap.set(tid, (countMap.get(tid) || 0) + 1)
    }
  }

  return {
    status: 200,
    body: {
      success: true,
      data: {
        tags: (tagRes.data || []).map((t) =>
          mapTagRow(t, countMap.get(String(t.id)) || 0)
        ),
      },
      message: 'Tags retrieved',
    },
  }
}

export async function handleCreateTag(request: NextRequest) {
  const { supabase } = await requireAdminContext(request)
  const body = await request.json().catch(() => ({}))
  const name = String(body?.name || '').trim()
  if (name.length < 2) throw new HttpError(400, 'Tag name is required')

  const slug = await generateUniqueSlug(supabase, 'tags', String(body?.slug || name))

  const { data, error } = await supabase
    .from('tags')
    .insert({
      name: name.slice(0, 60),
      slug,
      description: String(body?.description || '').trim().slice(0, 300),
    })
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  return {
    status: 201,
    body: {
      success: true,
      data: { tag: mapTagRow(data) },
      message: 'Tag created',
    },
  }
}

export async function handleUpdateTag(request: NextRequest, id: string) {
  if (!UUID_REGEX.test(id)) throw new HttpError(400, 'Invalid tag ID')
  const { supabase } = await requireAdminContext(request)
  const body = await request.json().catch(() => ({}))
  const name = String(body?.name || '').trim()
  if (name.length < 2) throw new HttpError(400, 'Tag name is required')

  const slug = await generateUniqueSlug(
    supabase,
    'tags',
    String(body?.slug || name),
    id
  )

  const { data, error } = await supabase
    .from('tags')
    .update({
      name: name.slice(0, 60),
      slug,
      description: String(body?.description || '').trim().slice(0, 300),
    })
    .eq('id', id)
    .select('*')
    .maybeSingle()

  if (error) handleSupabaseDbError(error)
  if (!data) throw new HttpError(404, 'Tag not found')

  return {
    status: 200,
    body: {
      success: true,
      data: { tag: mapTagRow(data) },
      message: 'Tag updated',
    },
  }
}

export async function handleDeleteTag(request: NextRequest, id: string) {
  if (!UUID_REGEX.test(id)) throw new HttpError(400, 'Invalid tag ID')
  const { supabase } = await requireAdminContext(request)

  const { data, error } = await supabase
    .from('tags')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) handleSupabaseDbError(error)
  if (!data) throw new HttpError(404, 'Tag not found')

  return {
    status: 200,
    body: { success: true, data: {}, message: 'Tag deleted' },
  }
}
