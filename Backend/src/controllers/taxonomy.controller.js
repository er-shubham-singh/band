import mongoose from 'mongoose'
import { z } from 'zod'
import { Category } from '../models/category.model.js'
import { Tag } from '../models/tag.model.js'
import { BlogPost } from '../models/blogPost.model.js'
import { ApiError } from '../utils/apiError.js'
import { ApiResponse } from '../utils/apiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'
import { generateUniqueSlug } from '../utils/slugify.js'

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(500).optional().default(''),
  seoTitle: z.string().trim().max(160).optional().default(''),
  seoDescription: z.string().trim().max(320).optional().default(''),
  coverImage: z.string().trim().optional().default(''),
  sortOrder: z.number().int().optional().default(0),
})

const tagSchema = z.object({
  name: z.string().trim().min(2, 'Tag name is required').max(60),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(300).optional().default(''),
})

export const listCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean()
  const counts = await BlogPost.aggregate([
    { $match: { category: { $ne: null } } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ])
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]))

  const enriched = categories.map((cat) => ({
    ...cat,
    postCount: countMap.get(String(cat._id)) || 0,
  }))

  return res
    .status(200)
    .json(new ApiResponse(200, { categories: enriched }, 'Categories retrieved'))
})

export const createCategory = asyncHandler(async (req, res) => {
  const parsed = categorySchema.safeParse(req.body)
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid category data')
  }

  const slug = await generateUniqueSlug(
    Category,
    parsed.data.slug || parsed.data.name
  )

  const category = await Category.create({
    ...parsed.data,
    slug,
  })

  return res
    .status(201)
    .json(new ApiResponse(201, { category }, 'Category created'))
})

export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid category ID')
  }

  const existing = await Category.findById(id)
  if (!existing) {
    throw new ApiError(404, 'Category not found')
  }

  const parsed = categorySchema.safeParse(req.body)
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid category data')
  }

  const slug = await generateUniqueSlug(
    Category,
    parsed.data.slug || parsed.data.name,
    existing._id
  )

  Object.assign(existing, parsed.data, { slug })
  await existing.save()

  return res
    .status(200)
    .json(new ApiResponse(200, { category: existing }, 'Category updated'))
})

export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid category ID')
  }

  const deleted = await Category.findByIdAndDelete(id)
  if (!deleted) {
    throw new ApiError(404, 'Category not found')
  }

  await BlogPost.updateMany({ category: id }, { $set: { category: null } })

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Category deleted'))
})

export const listTags = asyncHandler(async (req, res) => {
  const tags = await Tag.find().sort({ name: 1 }).lean()
  const counts = await BlogPost.aggregate([
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
  ])
  const countMap = new Map(counts.map((t) => [String(t._id), t.count]))

  const enriched = tags.map((tag) => ({
    ...tag,
    postCount: countMap.get(String(tag._id)) || 0,
  }))

  return res
    .status(200)
    .json(new ApiResponse(200, { tags: enriched }, 'Tags retrieved'))
})

export const createTag = asyncHandler(async (req, res) => {
  const parsed = tagSchema.safeParse(req.body)
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid tag data')
  }

  const slug = await generateUniqueSlug(Tag, parsed.data.slug || parsed.data.name)
  const tag = await Tag.create({ ...parsed.data, slug })

  return res.status(201).json(new ApiResponse(201, { tag }, 'Tag created'))
})

export const updateTag = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid tag ID')
  }

  const existing = await Tag.findById(id)
  if (!existing) {
    throw new ApiError(404, 'Tag not found')
  }

  const parsed = tagSchema.safeParse(req.body)
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid tag data')
  }

  const slug = await generateUniqueSlug(
    Tag,
    parsed.data.slug || parsed.data.name,
    existing._id
  )
  Object.assign(existing, parsed.data, { slug })
  await existing.save()

  return res.status(200).json(new ApiResponse(200, { tag: existing }, 'Tag updated'))
})

export const deleteTag = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid tag ID')
  }

  const deleted = await Tag.findByIdAndDelete(id)
  if (!deleted) {
    throw new ApiError(404, 'Tag not found')
  }

  await BlogPost.updateMany({ tags: id }, { $pull: { tags: id } })

  return res.status(200).json(new ApiResponse(200, {}, 'Tag deleted'))
})
