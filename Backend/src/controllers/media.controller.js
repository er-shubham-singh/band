import mongoose from 'mongoose'
import { MediaAsset } from '../models/mediaAsset.model.js'
import { WebsiteImage } from '../models/websiteImage.model.js'
import { ApiError } from '../utils/apiError.js'
import { ApiResponse } from '../utils/apiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'
import {
  deleteFromPersistentStorage,
  openGridFsDownloadStream,
  uploadBufferToPersistentStorage,
} from '../services/mediaStorage.service.js'

function resolvePublicApiUrl(req) {
  if (process.env.PUBLIC_API_URL) {
    return process.env.PUBLIC_API_URL
  }
  const proto = req.get('x-forwarded-proto') || req.protocol
  const host = req.get('x-forwarded-host') || req.get('host')
  return host ? `${proto}://${host}` : ''
}

export const listMedia = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 24))
  const q = req.query.q?.trim()

  const filter = {}
  if (q) {
    filter.$or = [
      { originalName: { $regex: q, $options: 'i' } },
      { altText: { $regex: q, $options: 'i' } },
      { caption: { $regex: q, $options: 'i' } },
    ]
  }

  const [items, total] = await Promise.all([
    MediaAsset.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    MediaAsset.countDocuments(filter),
  ])

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        items,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
      'Media library retrieved'
    )
  )
})

export const uploadMedia = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image file to upload')
  }

  const altText = String(req.body.altText || '').trim()
  const caption = String(req.body.caption || '').trim()
  const safeName = `${Date.now()}-${req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`

  const stored = await uploadBufferToPersistentStorage({
    buffer: req.file.buffer,
    filename: safeName,
    mimeType: req.file.mimetype,
    publicApiUrl: resolvePublicApiUrl(req),
  })

  const asset = await MediaAsset.create({
    filename: safeName,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    width: stored.width,
    height: stored.height,
    altText: altText || req.file.originalname.replace(/\.[^.]+$/, ''),
    caption,
    storageProvider: stored.storageProvider,
    url: stored.url,
    publicId: stored.publicId,
    gridFsId: stored.gridFsId,
    uploadedBy: req.user._id,
  })

  return res
    .status(201)
    .json(new ApiResponse(201, { media: asset }, 'Image uploaded successfully'))
})

export const updateMedia = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid media ID')
  }

  const asset = await MediaAsset.findById(id)
  if (!asset) {
    throw new ApiError(404, 'Media asset not found')
  }

  if (req.body.altText !== undefined) {
    asset.altText = String(req.body.altText).trim()
  }
  if (req.body.caption !== undefined) {
    asset.caption = String(req.body.caption).trim()
  }

  // Optional file replacement
  if (req.file) {
    const previousSnapshot = {
      storageProvider: asset.storageProvider,
      publicId: asset.publicId,
      gridFsId: asset.gridFsId,
    }
    const safeName = `${Date.now()}-${req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`
    const stored = await uploadBufferToPersistentStorage({
      buffer: req.file.buffer,
      filename: safeName,
      mimeType: req.file.mimetype,
      publicApiUrl: resolvePublicApiUrl(req),
    })

    asset.filename = safeName
    asset.originalName = req.file.originalname
    asset.mimeType = req.file.mimetype
    asset.size = req.file.size
    asset.width = stored.width
    asset.height = stored.height
    asset.storageProvider = stored.storageProvider
    asset.url = stored.url
    asset.publicId = stored.publicId
    asset.gridFsId = stored.gridFsId

    await deleteFromPersistentStorage(previousSnapshot)
  }

  await asset.save()

  return res
    .status(200)
    .json(new ApiResponse(200, { media: asset }, 'Media asset updated'))
})

export const deleteMedia = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid media ID')
  }

  const asset = await MediaAsset.findById(id)
  if (!asset) {
    throw new ApiError(404, 'Media asset not found')
  }

  // Prevent deleting images still referenced by live website slots, drafts, or history
  const referenced = await WebsiteImage.findOne({
    $or: [
      { desktopImageUrl: asset.url },
      { mobileImageUrl: asset.url },
      { 'draft.desktopImageUrl': asset.url },
      { 'draft.mobileImageUrl': asset.url },
      { 'history.desktopImageUrl': asset.url },
      { 'history.mobileImageUrl': asset.url },
    ],
  }).select('imageKey imageName')

  if (referenced) {
    throw new ApiError(
      409,
      `Cannot delete this image because it is referenced by Website Image "${referenced.imageName}" (${referenced.imageKey}) or its history.`
    )
  }

  await deleteFromPersistentStorage(asset)
  await MediaAsset.deleteOne({ _id: id })

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Media asset deleted'))
})

export const streamGridFsFile = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid file ID')
  }

  const result = await openGridFsDownloadStream(id)
  if (!result) {
    throw new ApiError(404, 'File not found')
  }

  res.setHeader('Content-Type', result.file.contentType || 'application/octet-stream')
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  result.stream.on('error', () => {
    if (!res.headersSent) {
      res.status(404).end()
    }
  })
  result.stream.pipe(res)
})
