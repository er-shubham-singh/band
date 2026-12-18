import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: 320,
      default: '',
    },
    coverImage: {
      type: String,
      trim: true,
      default: '',
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
)

export const Category =
  mongoose.models.Category || mongoose.model('Category', categorySchema)
