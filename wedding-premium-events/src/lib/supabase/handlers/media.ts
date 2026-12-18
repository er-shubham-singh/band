import type { NextRequest } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import {
  handleSupabaseDbError,
  mapMediaRow,
  requireAdminContext,
} from '../dataClient'
import { cleanPlainText, HttpError } from '../../contentProcessor'

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
])

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024
const STORAGE_BUCKET = 'website-media'
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function detectFormatFromMime(mimeType = ''): string {
  const map: Record<string, string> = {
    'image/jpeg': 'JPG',
    'image/jpg': 'JPG',
    'image/png': 'PNG',
    'image/webp': 'WEBP',
    'image/avif': 'AVIF',
    'image/gif': 'GIF',
  }
  return map[mimeType.toLowerCase()] || 'IMAGE'
}

export async function uploadFileToSupabaseStorage(
  supabase: SupabaseClient,
  file: File,
  folder = 'uploads'
): Promise<{
  storagePath: string
  publicUrl: string
  safeName: string
  format: string
}> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new HttpError(
      400,
      'Invalid file type. Only JPEG, PNG, WEBP, AVIF, and GIF images are allowed.'
    )
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new HttpError(400, 'Image exceeds the 8MB upload limit.')
  }

  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
  const storagePath = `${folder}/${safeName}`
  const buffer = Buffer.from(await file.arrayBuffer())

  const { error: uploadErr } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    })

  if (uploadErr) {
    throw new HttpError(
      502,
      `Supabase Storage upload failed (${STORAGE_BUCKET}): ${uploadErr.message}`
    )
  }

  const { data: pubData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(storagePath)

  return {
    storagePath,
    publicUrl: pubData.publicUrl,
    safeName,
    format: detectFormatFromMime(file.type),
  }
}

export async function handleListMedia(request: NextRequest) {
  const { supabase } = await requireAdminContext(request)
  const sp = request.nextUrl.searchParams
  const page = Math.max(1, Number(sp.get('page')) || 1)
  const limit = Math.min(60, Math.max(1, Number(sp.get('limit')) || 24))
  const q = sp.get('q')?.trim().toLowerCase() || ''

  const { data, error } = await supabase
    .from('media_assets')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) handleSupabaseDbError(error)

  let mapped = (data || []).map((r) => mapMediaRow(r))
  if (q) {
    mapped = mapped.filter(
      (item) =>
        item.originalName.toLowerCase().includes(q) ||
        (item.altText || '').toLowerCase().includes(q) ||
        (item.caption || '').toLowerCase().includes(q)
    )
  }

  const total = mapped.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const items = mapped.slice((page - 1) * limit, page * limit)

  return {
    status: 200,
    body: {
      success: true,
      data: { items, pagination: { page, limit, total, totalPages } },
      message: 'Media library retrieved',
    },
  }
}

export async function handleUploadMedia(request: NextRequest) {
  const { supabase, admin } = await requireAdminContext(request)
  const formData = await request.formData().catch(() => null)
  const file = formData?.get('file')
  if (!(file instanceof File)) {
    throw new HttpError(400, 'Please select an image file to upload')
  }

  const altText = cleanPlainText(String(formData?.get('altText') || ''), 250)
  const caption = cleanPlainText(String(formData?.get('caption') || ''), 300)

  const uploaded = await uploadFileToSupabaseStorage(supabase, file, 'blog')

  const { data: asset, error } = await supabase
    .from('media_assets')
    .insert({
      filename: uploaded.safeName,
      original_name: file.name,
      mime_type: file.type,
      size: file.size,
      alt_text: altText || file.name.replace(/\.[^.]+$/, ''),
      caption,
      storage_provider: 'supabase',
      storage_path: uploaded.storagePath,
      url: uploaded.publicUrl,
      uploaded_by: admin._id,
    })
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  return {
    status: 201,
    body: {
      success: true,
      data: { media: mapMediaRow(asset) },
      message: 'Image uploaded successfully',
    },
  }
}

export async function handleUpdateMedia(request: NextRequest, id: string) {
  if (!UUID_REGEX.test(id)) throw new HttpError(400, 'Invalid media ID')
  const { supabase } = await requireAdminContext(request)

  const { data: existing, error: fetchErr } = await supabase
    .from('media_assets')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (fetchErr) handleSupabaseDbError(fetchErr)
  if (!existing) throw new HttpError(404, 'Media asset not found')

  const formData = await request.formData().catch(() => null)
  if (!formData) throw new HttpError(400, 'Invalid multipart payload')

  const updates: Record<string, unknown> = {}
  if (formData.has('altText')) {
    updates.alt_text = cleanPlainText(String(formData.get('altText') || ''), 250)
  }
  if (formData.has('caption')) {
    updates.caption = cleanPlainText(String(formData.get('caption') || ''), 300)
  }

  const file = formData.get('file')
  if (file instanceof File && file.size > 0) {
    const uploaded = await uploadFileToSupabaseStorage(supabase, file, 'blog')
    if (existing.storage_path) {
      await supabase.storage.from(STORAGE_BUCKET).remove([existing.storage_path])
    }
    updates.filename = uploaded.safeName
    updates.original_name = file.name
    updates.mime_type = file.type
    updates.size = file.size
    updates.storage_provider = 'supabase'
    updates.storage_path = uploaded.storagePath
    updates.url = uploaded.publicUrl
  }

  const { data: updated, error } = await supabase
    .from('media_assets')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  return {
    status: 200,
    body: {
      success: true,
      data: { media: mapMediaRow(updated) },
      message: 'Media asset updated',
    },
  }
}

export async function handleDeleteMedia(request: NextRequest, id: string) {
  if (!UUID_REGEX.test(id)) throw new HttpError(400, 'Invalid media ID')
  const { supabase } = await requireAdminContext(request)

  const { data: asset, error: fetchErr } = await supabase
    .from('media_assets')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (fetchErr) handleSupabaseDbError(fetchErr)
  if (!asset) throw new HttpError(404, 'Media asset not found')

  // Protect images referenced in WebsiteImage live slots, drafts, or history
  const { data: siteImgs } = await supabase
    .from('website_images')
    .select('image_key, image_name, desktop_image_url, mobile_image_url, draft, history')

  const assetUrl = String(asset.url)
  const referenced = (siteImgs || []).find((row) => {
    if (row.desktop_image_url === assetUrl || row.mobile_image_url === assetUrl) {
      return true
    }
    const draft = row.draft as { desktopImageUrl?: string; mobileImageUrl?: string } | null
    if (draft?.desktopImageUrl === assetUrl || draft?.mobileImageUrl === assetUrl) {
      return true
    }
    const history = Array.isArray(row.history)
      ? (row.history as Array<{ desktopImageUrl?: string; mobileImageUrl?: string }>)
      : []
    return history.some(
      (h) => h.desktopImageUrl === assetUrl || h.mobileImageUrl === assetUrl
    )
  })

  if (referenced) {
    throw new HttpError(
      409,
      `Cannot delete this image because it is referenced by Website Image "${referenced.image_name}" (${referenced.image_key}) or its history.`
    )
  }

  if (asset.storage_path) {
    await supabase.storage.from(STORAGE_BUCKET).remove([asset.storage_path])
  }

  const { error: delErr } = await supabase.from('media_assets').delete().eq('id', id)
  if (delErr) handleSupabaseDbError(delErr)

  return {
    status: 200,
    body: { success: true, data: {}, message: 'Media asset deleted' },
  }
}
