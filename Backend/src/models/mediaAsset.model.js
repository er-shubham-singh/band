import mongoose from 'mongoose'

const mediaAssetSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
      trim: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    width: {
      type: Number,
      default: null,
    },
    height: {
      type: Number,
      default: null,
    },
    altText: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 'gridfs'],
      required: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      default: null,
    },
    gridFsId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
  },
  { timestamps: true }
)

mediaAssetSchema.index({ createdAt: -1 })
mediaAssetSchema.index({ originalName: 'text', altText: 'text', caption: 'text' })

export const MediaAsset =
  mongoose.models.MediaAsset || mongoose.model('MediaAsset', mediaAssetSchema)
