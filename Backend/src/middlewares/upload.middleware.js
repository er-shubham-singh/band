import multer from 'multer'
import { ApiError } from '../utils/apiError.js'

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
])

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024 // 8 MB

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new ApiError(
          400,
          'Invalid file type. Only JPEG, PNG, WEBP, AVIF, and GIF images are allowed.'
        )
      )
    }
    cb(null, true)
  },
})
