import mongoose from 'mongoose'

const imageSnapshotFields = {
  imageName: { type: String, trim: true, default: '' },
  desktopImageUrl: { type: String, trim: true, default: '' },
  mobileImageUrl: { type: String, trim: true, default: '' },
  altText: { type: String, trim: true, default: '' },
  caption: { type: String, trim: true, default: '' },
  width: { type: Number, default: null },
  height: { type: Number, default: null },
  format: { type: String, trim: true, default: '' },
  objectFit: {
    type: String,
    enum: ['cover', 'contain', 'fill', 'scale-down', 'none'],
    default: 'cover',
  },
  objectPosition: { type: String, trim: true, default: 'center center' },
  focalPoint: {
    x: { type: Number, min: 0, max: 100, default: 50 },
    y: { type: Number, min: 0, max: 100, default: 50 },
  },
}

const historyEntrySchema = new mongoose.Schema(
  {
    versionId: { type: String, required: true },
    ...imageSnapshotFields,
    replacedAt: { type: Date, default: Date.now },
    replacedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
    replacedByName: { type: String, trim: true, default: 'Admin' },
    note: { type: String, trim: true, default: '' },
  },
  { _id: false }
)

const stagedDraftSchema = new mongoose.Schema(
  {
    ...imageSnapshotFields,
    stagedAt: { type: Date, default: Date.now },
    stagedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
    stagedByName: { type: String, trim: true, default: '' },
  },
  { _id: false }
)

const websiteImageSchema = new mongoose.Schema(
  {
    imageKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    imageName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    pageName: {
      type: String,
      required: true,
      enum: [
        'Homepage',
        'About Us',
        'Services',
        'Gallery',
        'Testimonials',
        'Contact',
        'Other Pages',
      ],
      index: true,
    },
    sectionName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    previewPath: {
      type: String,
      trim: true,
      default: '/',
    },
    imageType: {
      type: String,
      required: true,
      enum: [
        'hero-background',
        'content-image',
        'service-card',
        'gallery-item',
        'video-poster',
        'logo',
        'seo-og',
      ],
    },
    desktopImageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    mobileImageUrl: {
      type: String,
      trim: true,
      default: '',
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
      maxlength: 300,
      default: '',
    },
    width: {
      type: Number,
      default: null,
    },
    height: {
      type: Number,
      default: null,
    },
    format: {
      type: String,
      trim: true,
      default: 'JPG',
    },
    objectFit: {
      type: String,
      enum: ['cover', 'contain', 'fill', 'scale-down', 'none'],
      default: 'cover',
    },
    objectPosition: {
      type: String,
      trim: true,
      default: 'center center',
    },
    focalPoint: {
      x: { type: Number, min: 0, max: 100, default: 50 },
      y: { type: Number, min: 0, max: 100, default: 50 },
    },
    status: {
      type: String,
      enum: ['published', 'draft_pending', 'archived'],
      default: 'published',
      index: true,
    },
    draft: {
      type: stagedDraftSchema,
      default: null,
    },
    history: {
      type: [historyEntrySchema],
      default: [],
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    lastPublishedAt: {
      type: Date,
      default: Date.now,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
    updatedByName: {
      type: String,
      trim: true,
      default: 'System Seed',
    },
  },
  { timestamps: true }
)

websiteImageSchema.index({ pageName: 1, sortOrder: 1 })
websiteImageSchema.index({ imageName: 'text', imageKey: 'text', sectionName: 'text', altText: 'text' })

export const WebsiteImage =
  mongoose.models.WebsiteImage ||
  mongoose.model('WebsiteImage', websiteImageSchema)
