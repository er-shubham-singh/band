import crypto from 'crypto'
import mongoose from 'mongoose'
import { z } from 'zod'
import { WebsiteImage } from '../models/websiteImage.model.js'
import { MediaAsset } from '../models/mediaAsset.model.js'
import { ApiError } from '../utils/apiError.js'
import { ApiResponse } from '../utils/apiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'
import { uploadBufferToPersistentStorage } from '../services/mediaStorage.service.js'
import { ensureWebsiteImagesSeed } from '../scripts/seedWebsiteImages.js'

function cleanText(value = '', maxLen = 250) {
  return String(value)
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, maxLen)
}

function resolvePublicApiUrl(req) {
  if (process.env.PUBLIC_API_URL) {
    return process.env.PUBLIC_API_URL
  }
  const proto = req.get('x-forwarded-proto') || req.protocol
  const host = req.get('x-forwarded-host') || req.get('host')
  return host ? `${proto}://${host}` : ''
}

function detectFormatFromMime(mimeType = '') {
  const map = {
    'image/jpeg': 'JPG',
    'image/jpg': 'JPG',
    'image/png': 'PNG',
    'image/webp': 'WEBP',
    'image/avif': 'AVIF',
    'image/gif': 'GIF',
  }
  return map[mimeType.toLowerCase()] || 'IMAGE'
}

const imageEditPayloadSchema = z.object({
  imageName: z.string().trim().min(2).max(140).optional(),
  desktopImageUrl: z.string().trim().min(1).optional(),
  mobileImageUrl: z.string().trim().optional(),
  altText: z.string().trim().max(250).optional(),
  caption: z.string().trim().max(300).optional(),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  format: z.string().trim().max(20).optional(),
  objectFit: z.enum(['cover', 'contain', 'fill', 'scale-down', 'none']).optional(),
  objectPosition: z.string().trim().max(60).optional(),
  focalPoint: z
    .object({
      x: z.number().min(0).max(100),
      y: z.number().min(0).max(100),
    })
    .optional(),
  note: z.string().trim().max(200).optional(),
})

function buildSanitizedSnapshot(input, fallback) {
  return {
    imageName: cleanText(input.imageName ?? fallback.imageName, 140) || fallback.imageName,
    desktopImageUrl: (input.desktopImageUrl ?? fallback.desktopImageUrl).trim(),
    mobileImageUrl: (input.mobileImageUrl ?? fallback.mobileImageUrl ?? '').trim(),
    altText: cleanText(input.altText ?? fallback.altText ?? '', 250),
    caption: cleanText(input.caption ?? fallback.caption ?? '', 300),
    width: input.width !== undefined ? input.width : fallback.width ?? null,
    height: input.height !== undefined ? input.height : fallback.height ?? null,
    format: cleanText(input.format ?? fallback.format ?? '', 20).toUpperCase(),
    objectFit: input.objectFit ?? fallback.objectFit ?? 'cover',
    objectPosition: cleanText(
      input.objectPosition ?? fallback.objectPosition ?? 'center center',
      60
    ),
    focalPoint: input.focalPoint ?? fallback.focalPoint ?? { x: 50, y: 50 },
  }
}

function createHistoryEntry(currentDoc, user, note = 'Replaced website image') {
  return {
    versionId: crypto.randomUUID(),
    imageName: currentDoc.imageName,
    desktopImageUrl: currentDoc.desktopImageUrl,
    mobileImageUrl: currentDoc.mobileImageUrl || '',
    altText: currentDoc.altText || '',
    caption: currentDoc.caption || '',
    width: currentDoc.width ?? null,
    height: currentDoc.height ?? null,
    format: currentDoc.format || '',
    objectFit: currentDoc.objectFit || 'cover',
    objectPosition: currentDoc.objectPosition || 'center center',
    focalPoint: currentDoc.focalPoint || { x: 50, y: 50 },
    replacedAt: new Date(),
    replacedBy: user?._id || null,
    replacedByName: user?.name || 'Admin',
    note: cleanText(note, 200),
  }
}

async function ensureSeededIfEmpty() {
  const count = await WebsiteImage.countDocuments()
  if (count === 0) {
    await ensureWebsiteImagesSeed()
  }
}

export const listWebsiteImages = asyncHandler(async (req, res) => {
  await ensureSeededIfEmpty()

  const pageName = req.query.pageName?.trim()
  const status = req.query.status?.trim()
  const q = req.query.q?.trim()

  const filter = {}
  if (pageName && pageName !== 'All Images') {
    filter.pageName = pageName
  }
  if (status && status !== 'all') {
    filter.status = status
  }
  if (q) {
    filter.$or = [
      { imageName: { $regex: q, $options: 'i' } },
      { imageKey: { $regex: q, $options: 'i' } },
      { sectionName: { $regex: q, $options: 'i' } },
      { altText: { $regex: q, $options: 'i' } },
    ]
  }

  const [items, countsAgg, totalAll, pendingCount] = await Promise.all([
    WebsiteImage.find(filter).sort({ sortOrder: 1, imageName: 1 }).lean(),
    WebsiteImage.aggregate([
      { $group: { _id: '$pageName', count: { $sum: 1 } } },
    ]),
    WebsiteImage.countDocuments(),
    WebsiteImage.countDocuments({ status: 'draft_pending' }),
  ])

  const pageCounts = { 'All Images': totalAll }
  for (const row of countsAgg) {
    pageCounts[row._id] = row.count
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        items,
        pageCounts,
        pendingCount,
      },
      'Website images retrieved'
    )
  )
})

export const getWebsiteImageById = asyncHandler(async (req, res) => {
  await ensureSeededIfEmpty()
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid website image ID')
  }

  const item = await WebsiteImage.findById(id).lean()
  if (!item) {
    throw new ApiError(404, 'Website image entry not found')
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { item }, 'Website image retrieved'))
})

export const uploadWebsiteImageFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please choose a valid image file (JPG, PNG, WebP, or AVIF)')
  }

  const width = req.body.width ? Number(req.body.width) || null : null
  const height = req.body.height ? Number(req.body.height) || null : null
  const altText = cleanText(req.body.altText || '', 250)
  const caption = cleanText(req.body.caption || '', 300)
  const safeName = `site-${Date.now()}-${req.file.originalname.replace(
    /[^a-zA-Z0-9._-]/g,
    '_'
  )}`

  const stored = await uploadBufferToPersistentStorage({
    buffer: req.file.buffer,
    filename: safeName,
    mimeType: req.file.mimetype,
    publicApiUrl: resolvePublicApiUrl(req),
  })

  const format = detectFormatFromMime(req.file.mimetype)

  const asset = await MediaAsset.create({
    filename: safeName,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    width: stored.width ?? width,
    height: stored.height ?? height,
    altText: altText || req.file.originalname.replace(/\.[^.]+$/, ''),
    caption,
    storageProvider: stored.storageProvider,
    url: stored.url,
    publicId: stored.publicId,
    gridFsId: stored.gridFsId,
    uploadedBy: req.user._id,
  })

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        mediaId: asset._id,
        url: stored.url,
        format,
        width: asset.width,
        height: asset.height,
        size: req.file.size,
        storageProvider: stored.storageProvider,
      },
      'Image uploaded to persistent storage'
    )
  )
})

export const stageWebsiteImageChanges = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid website image ID')
  }

  const parsed = imageEditPayloadSchema.safeParse(req.body)
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid image settings')
  }

  const item = await WebsiteImage.findById(id)
  if (!item) {
    throw new ApiError(404, 'Website image entry not found')
  }

  const baseSource = item.draft || item
  const snapshot = buildSanitizedSnapshot(parsed.data, baseSource)

  item.draft = {
    ...snapshot,
    stagedAt: new Date(),
    stagedBy: req.user._id,
    stagedByName: req.user.name,
  }
  item.status = 'draft_pending'
  await item.save()

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { item },
        'Changes saved as draft. Live website image remains unchanged until published.'
      )
    )
})

export const publishWebsiteImageChanges = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid website image ID')
  }

  const parsed = imageEditPayloadSchema.safeParse(req.body || {})
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid publish payload')
  }

  const item = await WebsiteImage.findById(id)
  if (!item) {
    throw new ApiError(404, 'Website image entry not found')
  }

  const hasDirectChanges = Object.keys(parsed.data).length > 0
  if (!hasDirectChanges && !item.draft) {
    throw new ApiError(400, 'No staged or pending changes to publish')
  }

  const baseSource = item.draft || item
  const nextSnapshot = buildSanitizedSnapshot(parsed.data, baseSource)

  // Save current live image into replacement history before updating
  const historyEntry = createHistoryEntry(
    item,
    req.user,
    parsed.data.note || 'Replaced and published via Website Image Management'
  )

  item.history = [historyEntry, ...(item.history || [])].slice(0, 30)
  item.imageName = nextSnapshot.imageName
  item.desktopImageUrl = nextSnapshot.desktopImageUrl
  item.mobileImageUrl = nextSnapshot.mobileImageUrl
  item.altText = nextSnapshot.altText
  item.caption = nextSnapshot.caption
  item.width = nextSnapshot.width
  item.height = nextSnapshot.height
  item.format = nextSnapshot.format || item.format
  item.objectFit = nextSnapshot.objectFit
  item.objectPosition = nextSnapshot.objectPosition
  item.focalPoint = nextSnapshot.focalPoint
  item.draft = null
  item.status = 'published'
  item.lastPublishedAt = new Date()
  item.updatedBy = req.user._id
  item.updatedByName = req.user.name

  await item.save()

  return res
    .status(200)
    .json(new ApiResponse(200, { item }, 'Website image published to live site'))
})

export const cancelWebsiteImageChanges = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid website image ID')
  }

  const item = await WebsiteImage.findById(id)
  if (!item) {
    throw new ApiError(404, 'Website image entry not found')
  }

  item.draft = null
  item.status = 'published'
  await item.save()

  return res
    .status(200)
    .json(new ApiResponse(200, { item }, 'Draft changes discarded'))
})

export const restoreWebsiteImageVersion = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid website image ID')
  }

  const item = await WebsiteImage.findById(id)
  if (!item) {
    throw new ApiError(404, 'Website image entry not found')
  }

  if (!item.history || item.history.length === 0) {
    throw new ApiError(400, 'No previous image version available to restore')
  }

  const requestedVersionId = req.body?.versionId
  const targetVersion = requestedVersionId
    ? item.history.find((h) => h.versionId === requestedVersionId)
    : item.history[0]

  if (!targetVersion) {
    throw new ApiError(404, 'Requested history version not found')
  }

  const currentSnapshot = createHistoryEntry(
    item,
    req.user,
    `Snapshot before restoring version from ${new Date(
      targetVersion.replacedAt
    ).toLocaleDateString()}`
  )

  item.history = [currentSnapshot, ...item.history].slice(0, 30)
  item.imageName = targetVersion.imageName || item.imageName
  item.desktopImageUrl = targetVersion.desktopImageUrl
  item.mobileImageUrl = targetVersion.mobileImageUrl || ''
  item.altText = targetVersion.altText || ''
  item.caption = targetVersion.caption || ''
  item.width = targetVersion.width ?? null
  item.height = targetVersion.height ?? null
  item.format = targetVersion.format || item.format
  item.objectFit = targetVersion.objectFit || 'cover'
  item.objectPosition = targetVersion.objectPosition || 'center center'
  item.focalPoint = targetVersion.focalPoint || { x: 50, y: 50 }
  item.draft = null
  item.status = 'published'
  item.lastPublishedAt = new Date()
  item.updatedBy = req.user._id
  item.updatedByName = req.user.name

  await item.save()

  return res
    .status(200)
    .json(new ApiResponse(200, { item }, 'Previous website image restored and published'))
})

export const getPublicWebsiteImages = asyncHandler(async (req, res) => {
  await ensureSeededIfEmpty()

  const items = await WebsiteImage.find({ status: { $ne: 'archived' } })
    .sort({ sortOrder: 1 })
    .select(
      'imageKey desktopImageUrl mobileImageUrl altText caption width height objectFit objectPosition focalPoint lastPublishedAt'
    )
    .lean()

  const images = {}
  for (const item of items) {
    images[item.imageKey] = {
      imageKey: item.imageKey,
      desktopImageUrl: item.desktopImageUrl,
      mobileImageUrl: item.mobileImageUrl || '',
      altText: item.altText || '',
      caption: item.caption || '',
      width: item.width ?? null,
      height: item.height ?? null,
      objectFit: item.objectFit || 'cover',
      objectPosition: item.objectPosition || 'center center',
      focalPoint: item.focalPoint || { x: 50, y: 50 },
      lastPublishedAt: item.lastPublishedAt,
    }
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { images }, 'Public website image registry retrieved'))
})
