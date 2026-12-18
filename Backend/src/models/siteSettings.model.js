import mongoose from 'mongoose'

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'global',
    },
    siteName: {
      type: String,
      trim: true,
      default: 'Great Popular Band',
    },
    siteUrl: {
      type: String,
      trim: true,
      default: 'https://www.greatpopularband.com',
    },
    blogTitle: {
      type: String,
      trim: true,
      default: 'Royal Baraat & Wedding Celebrations Journal',
    },
    blogDescription: {
      type: String,
      trim: true,
      default:
        'Expert wedding Baraat guides, Punjabi Dhol traditions, DJ on Wheels ideas, vintage car entries, and royal celebration inspiration from Great Popular Band.',
    },
    defaultMetaTitle: {
      type: String,
      trim: true,
      default: 'Great Popular Band Blog | Royal Wedding Baraat & Event Guides',
    },
    defaultMetaDescription: {
      type: String,
      trim: true,
      default:
        'Discover wedding procession tips, Punjabi Dhol inspiration, royal baggi arrival ideas, and Baraat planning guides by Great Popular Band.',
    },
    defaultKeywords: {
      type: [String],
      default: [
        'Indian wedding band',
        'baraat band Dehradun',
        'Punjabi dhol wedding',
        'DJ on wheels',
        'royal baggi wedding entry',
        'vintage car baraat',
      ],
    },
    defaultOgImage: {
      type: String,
      trim: true,
      default: 'https://cdn.corenexis.com/files/c/6192992720.jpg',
    },
    twitterHandle: {
      type: String,
      trim: true,
      default: '',
    },
    organizationName: {
      type: String,
      trim: true,
      default: 'Great Popular Band',
    },
    organizationLogo: {
      type: String,
      trim: true,
      default: '/image.png',
    },
    contactPhone: {
      type: String,
      trim: true,
      default: '+91 86309 20806',
    },
    contactEmail: {
      type: String,
      trim: true,
      default: 'greatpopularbanddehradun@gmail.com',
    },
    postsPerPage: {
      type: Number,
      default: 9,
      min: 3,
      max: 24,
    },
    robotsIndexSite: {
      type: Boolean,
      default: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
  },
  { timestamps: true }
)

export const SiteSettings =
  mongoose.models.SiteSettings ||
  mongoose.model('SiteSettings', siteSettingsSchema)
