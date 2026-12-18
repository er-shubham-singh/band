import crypto from 'crypto'
import type { NextRequest } from 'next/server'
import {
  handleSupabaseDbError,
  mapWebsiteImageRow,
  requireAdminContext,
} from '../dataClient'
import { uploadFileToSupabaseStorage } from './media'
import { cleanPlainText, HttpError } from '../../contentProcessor'
import type {
  WebsiteImageHistoryEntry,
  WebsiteImageRecord,
  WebsiteImageSnapshot,
} from '../../websiteImages'

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function buildSanitizedSnapshot(
  input: Record<string, unknown>,
  fallback: WebsiteImageSnapshot
): WebsiteImageSnapshot {
  const focalIn = input.focalPoint as { x?: number; y?: number } | undefined
  return {
    imageName:
      cleanPlainText(String(input.imageName ?? fallback.imageName ?? ''), 140) ||
      fallback.imageName,
    desktopImageUrl: String(
      input.desktopImageUrl ?? fallback.desktopImageUrl ?? ''
    ).trim(),
    mobileImageUrl: String(
      input.mobileImageUrl ?? fallback.mobileImageUrl ?? ''
    ).trim(),
    altText: cleanPlainText(String(input.altText ?? fallback.altText ?? ''), 250),
    caption: cleanPlainText(String(input.caption ?? fallback.caption ?? ''), 300),
    width:
      input.width !== undefined
        ? (input.width as number | null)
        : fallback.width ?? null,
    height:
      input.height !== undefined
        ? (input.height as number | null)
        : fallback.height ?? null,
    format: cleanPlainText(String(input.format ?? fallback.format ?? ''), 20).toUpperCase(),
    objectFit:
      (input.objectFit as WebsiteImageSnapshot['objectFit']) ??
      fallback.objectFit ??
      'cover',
    objectPosition: cleanPlainText(
      String(input.objectPosition ?? fallback.objectPosition ?? 'center center'),
      60
    ),
    focalPoint: focalIn
      ? {
          x: Math.max(0, Math.min(100, Number(focalIn.x ?? 50))),
          y: Math.max(0, Math.min(100, Number(focalIn.y ?? 50))),
        }
      : fallback.focalPoint ?? { x: 50, y: 50 },
  }
}

function createHistoryEntry(
  current: WebsiteImageRecord,
  admin: { _id: string; name: string },
  note = 'Replaced website image'
): WebsiteImageHistoryEntry {
  return {
    versionId: crypto.randomUUID(),
    imageName: current.imageName,
    desktopImageUrl: current.desktopImageUrl,
    mobileImageUrl: current.mobileImageUrl || '',
    altText: current.altText || '',
    caption: current.caption || '',
    width: current.width ?? null,
    height: current.height ?? null,
    format: current.format || '',
    objectFit: current.objectFit || 'cover',
    objectPosition: current.objectPosition || 'center center',
    focalPoint: current.focalPoint || { x: 50, y: 50 },
    replacedAt: new Date().toISOString(),
    replacedBy: admin._id,
    replacedByName: admin.name,
    note: cleanPlainText(note, 200),
  }
}

export async function handleListWebsiteImages(request: NextRequest) {
  const { supabase } = await requireAdminContext(request)
  const sp = request.nextUrl.searchParams

  const pageName = sp.get('pageName')?.trim() || ''
  const status = sp.get('status')?.trim() || ''
  const q = sp.get('q')?.trim().toLowerCase() || ''

  const { data, error } = await supabase
    .from('website_images')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('image_name', { ascending: true })

  if (error) handleSupabaseDbError(error)

  const allMapped = (data || []).map((r) => mapWebsiteImageRow(r))

  const pageCounts: Record<string, number> = { 'All Images': allMapped.length }
  let pendingCount = 0
  for (const item of allMapped) {
    pageCounts[item.pageName] = (pageCounts[item.pageName] || 0) + 1
    if (item.status === 'draft_pending') pendingCount += 1
  }

  let filtered = allMapped
  if (pageName && pageName !== 'All Images') {
    filtered = filtered.filter((i) => i.pageName === pageName)
  }
  if (status && status !== 'all') {
    filtered = filtered.filter((i) => i.status === status)
  }
  if (q) {
    filtered = filtered.filter(
      (i) =>
        i.imageName.toLowerCase().includes(q) ||
        i.imageKey.toLowerCase().includes(q) ||
        i.sectionName.toLowerCase().includes(q) ||
        (i.altText || '').toLowerCase().includes(q)
    )
  }

  return {
    status: 200,
    body: {
      success: true,
      data: { items: filtered, pageCounts, pendingCount },
      message: 'Website images retrieved',
    },
  }
}

export async function handleGetWebsiteImage(request: NextRequest, id: string) {
  if (!UUID_REGEX.test(id)) throw new HttpError(400, 'Invalid website image ID')
  const { supabase } = await requireAdminContext(request)

  const { data, error } = await supabase
    .from('website_images')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) handleSupabaseDbError(error)
  if (!data) throw new HttpError(404, 'Website image entry not found')

  return {
    status: 200,
    body: {
      success: true,
      data: { item: mapWebsiteImageRow(data) },
      message: 'Website image retrieved',
    },
  }
}

export async function handleUploadWebsiteImageFile(request: NextRequest) {
  const { supabase, admin } = await requireAdminContext(request)
  const formData = await request.formData().catch(() => null)
  const file = formData?.get('file')
  if (!(file instanceof File)) {
    throw new HttpError(
      400,
      'Please choose a valid image file (JPG, PNG, WebP, or AVIF)'
    )
  }

  const width = formData?.get('width') ? Number(formData.get('width')) || null : null
  const height = formData?.get('height') ? Number(formData.get('height')) || null : null
  const altText = cleanPlainText(String(formData?.get('altText') || ''), 250)
  const caption = cleanPlainText(String(formData?.get('caption') || ''), 300)

  const uploaded = await uploadFileToSupabaseStorage(supabase, file, 'website')

  const { data: asset, error } = await supabase
    .from('media_assets')
    .insert({
      filename: uploaded.safeName,
      original_name: file.name,
      mime_type: file.type,
      size: file.size,
      width,
      height,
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
      data: {
        mediaId: asset.id,
        url: uploaded.publicUrl,
        format: uploaded.format,
        width: asset.width,
        height: asset.height,
        size: file.size,
        storageProvider: 'supabase',
      },
      message: 'Image uploaded to persistent storage',
    },
  }
}

export async function handleStageWebsiteImage(request: NextRequest, id: string) {
  if (!UUID_REGEX.test(id)) throw new HttpError(400, 'Invalid website image ID')
  const { supabase, admin } = await requireAdminContext(request)
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>

  const { data: row, error: fetchErr } = await supabase
    .from('website_images')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (fetchErr) handleSupabaseDbError(fetchErr)
  if (!row) throw new HttpError(404, 'Website image entry not found')

  const current = mapWebsiteImageRow(row)
  const snapshot = buildSanitizedSnapshot(body, current.draft || current)

  const draftObj = {
    ...snapshot,
    stagedAt: new Date().toISOString(),
    stagedBy: admin._id,
    stagedByName: admin.name,
  }

  const { data: updated, error } = await supabase
    .from('website_images')
    .update({
      draft: draftObj,
      status: 'draft_pending',
    })
    .eq('id', id)
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  return {
    status: 200,
    body: {
      success: true,
      data: { item: mapWebsiteImageRow(updated) },
      message:
        'Changes saved as draft. Live website image remains unchanged until published.',
    },
  }
}

export async function handlePublishWebsiteImage(request: NextRequest, id: string) {
  if (!UUID_REGEX.test(id)) throw new HttpError(400, 'Invalid website image ID')
  const { supabase, admin } = await requireAdminContext(request)
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>

  const { data: row, error: fetchErr } = await supabase
    .from('website_images')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (fetchErr) handleSupabaseDbError(fetchErr)
  if (!row) throw new HttpError(404, 'Website image entry not found')

  const current = mapWebsiteImageRow(row)
  const hasDirectChanges = Object.keys(body || {}).length > 0
  if (!hasDirectChanges && !current.draft) {
    throw new HttpError(400, 'No staged or pending changes to publish')
  }

  const nextSnapshot = buildSanitizedSnapshot(body, current.draft || current)
  const historyEntry = createHistoryEntry(
    current,
    admin,
    String(body?.note || 'Replaced and published via Website Image Management')
  )
  const nextHistory = [historyEntry, ...(current.history || [])].slice(0, 30)

  const { data: updated, error } = await supabase
    .from('website_images')
    .update({
      image_name: nextSnapshot.imageName || current.imageName,
      desktop_image_url: nextSnapshot.desktopImageUrl,
      mobile_image_url: nextSnapshot.mobileImageUrl || '',
      alt_text: nextSnapshot.altText || '',
      caption: nextSnapshot.caption || '',
      width: nextSnapshot.width ?? null,
      height: nextSnapshot.height ?? null,
      format: nextSnapshot.format || current.format,
      object_fit: nextSnapshot.objectFit || 'cover',
      object_position: nextSnapshot.objectPosition || 'center center',
      focal_point: nextSnapshot.focalPoint || { x: 50, y: 50 },
      draft: null,
      history: nextHistory,
      status: 'published',
      last_published_at: new Date().toISOString(),
      updated_by: admin._id,
      updated_by_name: admin.name,
    })
    .eq('id', id)
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  return {
    status: 200,
    body: {
      success: true,
      data: { item: mapWebsiteImageRow(updated) },
      message: 'Website image published to live site',
    },
  }
}

export async function handleCancelWebsiteImage(request: NextRequest, id: string) {
  if (!UUID_REGEX.test(id)) throw new HttpError(400, 'Invalid website image ID')
  const { supabase } = await requireAdminContext(request)

  const { data: updated, error } = await supabase
    .from('website_images')
    .update({
      draft: null,
      status: 'published',
    })
    .eq('id', id)
    .select('*')
    .maybeSingle()

  if (error) handleSupabaseDbError(error)
  if (!updated) throw new HttpError(404, 'Website image entry not found')

  return {
    status: 200,
    body: {
      success: true,
      data: { item: mapWebsiteImageRow(updated) },
      message: 'Draft changes discarded',
    },
  }
}

export async function handleRestoreWebsiteImage(request: NextRequest, id: string) {
  if (!UUID_REGEX.test(id)) throw new HttpError(400, 'Invalid website image ID')
  const { supabase, admin } = await requireAdminContext(request)
  const body = (await request.json().catch(() => ({}))) as { versionId?: string }

  const { data: row, error: fetchErr } = await supabase
    .from('website_images')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (fetchErr) handleSupabaseDbError(fetchErr)
  if (!row) throw new HttpError(404, 'Website image entry not found')

  const current = mapWebsiteImageRow(row)
  const history = current.history || []
  if (history.length === 0) {
    throw new HttpError(400, 'No previous image version available to restore')
  }

  const targetVersion = body?.versionId
    ? history.find((h) => h.versionId === body.versionId)
    : history[0]

  if (!targetVersion) {
    throw new HttpError(404, 'Requested history version not found')
  }

  const snapshot = createHistoryEntry(
    current,
    admin,
    `Snapshot before restoring version from ${new Date(
      targetVersion.replacedAt
    ).toLocaleDateString()}`
  )
  const nextHistory = [snapshot, ...history].slice(0, 30)

  const { data: updated, error } = await supabase
    .from('website_images')
    .update({
      image_name: targetVersion.imageName || current.imageName,
      desktop_image_url: targetVersion.desktopImageUrl,
      mobile_image_url: targetVersion.mobileImageUrl || '',
      alt_text: targetVersion.altText || '',
      caption: targetVersion.caption || '',
      width: targetVersion.width ?? null,
      height: targetVersion.height ?? null,
      format: targetVersion.format || current.format,
      object_fit: targetVersion.objectFit || 'cover',
      object_position: targetVersion.objectPosition || 'center center',
      focal_point: targetVersion.focalPoint || { x: 50, y: 50 },
      draft: null,
      history: nextHistory,
      status: 'published',
      last_published_at: new Date().toISOString(),
      updated_by: admin._id,
      updated_by_name: admin.name,
    })
    .eq('id', id)
    .select('*')
    .single()

  if (error) handleSupabaseDbError(error)

  return {
    status: 200,
    body: {
      success: true,
      data: { item: mapWebsiteImageRow(updated) },
      message: 'Previous website image restored and published',
    },
  }
}
