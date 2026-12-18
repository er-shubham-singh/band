import mongoose from 'mongoose'
import { v2 as cloudinary } from 'cloudinary'
import { Readable } from 'stream'

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  )
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  })
}

function getGridFsBucket() {
  if (!mongoose.connection?.db) {
    throw new Error('MongoDB connection is not initialized for GridFS storage')
  }
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'media_uploads',
  })
}

export async function uploadBufferToPersistentStorage({
  buffer,
  filename,
  mimeType,
  publicApiUrl = '',
}) {
  if (isCloudinaryConfigured()) {
    configureCloudinary()
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'great-popular-band/blog',
          resource_type: 'image',
          use_filename: true,
          unique_filename: true,
        },
        (err, res) => {
          if (err) return reject(err)
          resolve(res)
        }
      )
      Readable.from(buffer).pipe(uploadStream)
    })

    return {
      storageProvider: 'cloudinary',
      url: result.secure_url,
      publicId: result.public_id,
      gridFsId: null,
      width: result.width || null,
      height: result.height || null,
    }
  }

  // Persistent fallback in MongoDB GridFS (never uses ephemeral local disk)
  const bucket = getGridFsBucket()
  const uploadStream = bucket.openUploadStream(filename, {
    contentType: mimeType,
  })

  await new Promise((resolve, reject) => {
    Readable.from(buffer)
      .pipe(uploadStream)
      .on('error', reject)
      .on('finish', resolve)
  })

  const gridFsId = uploadStream.id
  const baseUrl = publicApiUrl ? publicApiUrl.replace(/\/+$/, '') : ''
  return {
    storageProvider: 'gridfs',
    url: `${baseUrl}/api/media/file/${gridFsId.toString()}`,
    publicId: null,
    gridFsId,
    width: null,
    height: null,
  }
}

export async function deleteFromPersistentStorage(mediaAsset) {
  if (!mediaAsset) return

  if (mediaAsset.storageProvider === 'cloudinary' && mediaAsset.publicId) {
    if (isCloudinaryConfigured()) {
      configureCloudinary()
      await cloudinary.uploader.destroy(mediaAsset.publicId, {
        resource_type: 'image',
      })
    }
    return
  }

  if (mediaAsset.storageProvider === 'gridfs' && mediaAsset.gridFsId) {
    const bucket = getGridFsBucket()
    try {
      await bucket.delete(new mongoose.Types.ObjectId(mediaAsset.gridFsId))
    } catch (err) {
      if (!String(err?.message || '').includes('File not found')) {
        throw err
      }
    }
  }
}

export async function openGridFsDownloadStream(fileId) {
  const bucket = getGridFsBucket()
  const objectId = new mongoose.Types.ObjectId(fileId)
  const files = await bucket.find({ _id: objectId }).toArray()
  if (!files.length) return null
  return {
    file: files[0],
    stream: bucket.openDownloadStream(objectId),
  }
}
