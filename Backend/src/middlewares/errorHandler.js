import { ApiError } from '../utils/apiError.js'

const errorHandler = (err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors || [],
    })
  }

  if (err?.name === 'MulterError') {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Image exceeds the 8MB upload limit.'
        : err.message
    return res.status(400).json({
      success: false,
      message,
      errors: [],
    })
  }

  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  })
}

export { errorHandler }
