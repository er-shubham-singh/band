import mongoose from 'mongoose'

const headingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    text: { type: String, required: true },
    level: { type: Number, enum: [1, 2, 3, 4], required: true },
  },
  { _id: false }
)

const blogPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Article title is required'],
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    excerpt: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    contentHtml: {
      type: String,
      default: '',
    },
    contentJson: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    featuredImage: {
      url: { type: String, trim: true, default: '' },
      alt: { type: String, trim: true, default: '' },
      caption: { type: String, trim: true, default: '' },
      mediaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MediaAsset',
        default: null,
      },
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
      index: true,
    },
    tags: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tag',
      },
    ],
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
    authorName: {
      type: String,
      trim: true,
      default: 'Great Popular Band Editorial',
    },
    authorRole: {
      type: String,
      trim: true,
      default: 'Royal Baraat Specialists',
    },
    authorBio: {
      type: String,
      trim: true,
      default:
        'Sharing 35+ years of Indian wedding procession expertise, Punjabi Dhol traditions, DJ on Wheels insights, and royal Baraat planning guides.',
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'scheduled', 'unpublished'],
      default: 'draft',
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
      index: true,
    },
    scheduledFor: {
      type: Date,
      default: null,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    readingTimeMinutes: {
      type: Number,
      default: 1,
    },
    wordCount: {
      type: Number,
      default: 0,
    },
    headings: {
      type: [headingSchema],
      default: [],
    },
    seo: {
      metaTitle: { type: String, trim: true, maxlength: 160, default: '' },
      metaDescription: { type: String, trim: true, maxlength: 320, default: '' },
      focusKeyword: { type: String, trim: true, maxlength: 120, default: '' },
      keywords: [{ type: String, trim: true }],
      canonicalUrl: { type: String, trim: true, default: '' },
      ogTitle: { type: String, trim: true, maxlength: 160, default: '' },
      ogDescription: { type: String, trim: true, maxlength: 320, default: '' },
      ogImage: { type: String, trim: true, default: '' },
      twitterTitle: { type: String, trim: true, maxlength: 160, default: '' },
      twitterDescription: { type: String, trim: true, maxlength: 320, default: '' },
      twitterImage: { type: String, trim: true, default: '' },
      noIndex: { type: Boolean, default: false },
      noFollow: { type: Boolean, default: false },
    },
    previewToken: {
      type: String,
      default: null,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
  },
  { timestamps: true }
)

blogPostSchema.index({ status: 1, publishedAt: -1 })
blogPostSchema.index({ status: 1, 'seo.noIndex': 1 })
blogPostSchema.index({ tags: 1, status: 1 })
blogPostSchema.index({ title: 'text', excerpt: 'text', 'seo.keywords': 'text' })

export const BlogPost =
  mongoose.models.BlogPost || mongoose.model('BlogPost', blogPostSchema)
