import type { NextRequest } from 'next/server'
import {
  handleSupabaseDbError,
  mapSettingsRow,
  requireAdminContext,
} from '../dataClient'
import { HttpError } from '../../contentProcessor'

export async function handleGetAdminSettings(request: NextRequest) {
  const { supabase } = await requireAdminContext(request)

  const { data: existingData, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('key', 'global')
    .maybeSingle()
  let data = existingData

  if (error) handleSupabaseDbError(error)

  if (!data) {
    const inserted = await supabase
      .from('site_settings')
      .insert({ key: 'global' })
      .select('*')
      .single()
    if (inserted.error) handleSupabaseDbError(inserted.error)
    data = inserted.data
  }

  return {
    status: 200,
    body: {
      success: true,
      data: { settings: mapSettingsRow(data) },
      message: 'SEO settings retrieved',
    },
  }
}

export async function handleUpdateAdminSettings(request: NextRequest) {
  const { supabase, admin } = await requireAdminContext(request)
  const body = await request.json().catch(() => ({}))

  const postsPerPage = Number(body?.postsPerPage ?? 9)
  if (Number.isNaN(postsPerPage) || postsPerPage < 3 || postsPerPage > 24) {
    throw new HttpError(400, 'Posts per page must be between 3 and 24')
  }

  const updates: Record<string, unknown> = {
    updated_by: admin._id,
  }
  if (body?.siteName !== undefined) updates.site_name = String(body.siteName).trim()
  if (body?.siteUrl !== undefined) updates.site_url = String(body.siteUrl).trim()
  if (body?.blogTitle !== undefined) updates.blog_title = String(body.blogTitle).trim()
  if (body?.blogDescription !== undefined) {
    updates.blog_description = String(body.blogDescription).trim()
  }
  if (body?.defaultMetaTitle !== undefined) {
    updates.default_meta_title = String(body.defaultMetaTitle).trim()
  }
  if (body?.defaultMetaDescription !== undefined) {
    updates.default_meta_description = String(body.defaultMetaDescription).trim()
  }
  if (Array.isArray(body?.defaultKeywords)) {
    updates.default_keywords = (body.defaultKeywords as string[])
      .map((k) => k.trim())
      .filter(Boolean)
  }
  if (body?.defaultOgImage !== undefined) {
    updates.default_og_image = String(body.defaultOgImage).trim()
  }
  if (body?.twitterHandle !== undefined) {
    updates.twitter_handle = String(body.twitterHandle).trim()
  }
  if (body?.postsPerPage !== undefined) {
    updates.posts_per_page = postsPerPage
  }
  if (body?.robotsIndexSite !== undefined) {
    updates.robots_index_site = Boolean(body.robotsIndexSite)
  }

  const { data, error } = await supabase
    .from('site_settings')
    .update(updates)
    .eq('key', 'global')
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  return {
    status: 200,
    body: {
      success: true,
      data: { settings: mapSettingsRow(data) },
      message: 'SEO settings updated',
    },
  }
}
