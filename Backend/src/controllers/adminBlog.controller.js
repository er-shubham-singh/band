import crypto from 'crypto'
import mongoose from 'mongoose'
import { z } from 'zod'
import { BlogPost } from '../models/blogPost.model.js'
import { Category } from '../models/category.model.js'
import { Tag } from '../models/tag.model.js'
import { MediaAsset } from '../models/mediaAsset.model.js'
import { ApiError } from '../utils/apiError.js'
import { ApiResponse } from '../utils/apiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'
import { generateUniqueSlug } from '../utils/slugify.js'
import { processArticleHtml } from '../utils/contentProcessor.js'
import { publishDueScheduledPosts } from '../services/scheduler.service.js'

const blogInputSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200),
  slug: z.string().trim().optional(),
  excerpt: z.string().trim().max(600).optional().default(''),
  contentHtml: z.string().optional().default(''),
  contentJson: z.any().optional().default(null),
  featuredImage: z
    .object({
      url: z.string().trim().optional().default(''),
      alt: z.string().trim().optional().default(''),
      caption: z.string().trim().optional().default(''),
      mediaId: z.string().nullable().optional().default(null),
    })
    .optional()
    .default({ url: '', alt: '', caption: '', mediaId: null }),
  category: z.string().nullable().optional().default(null),
  tags: z.array(z.string()).optional().default([]),
  authorName: z.string().trim().max(120).optional(),
  authorRole: z.string().trim().max(120).optional(),
  authorBio: z.string().trim().max(500).optional(),
  status: z
    .enum(['draft', 'published', 'scheduled', 'unpublished'])
    .optional()
    .default('draft'),
  scheduledFor: z.string().nullable().optional().default(null),
  isFeatured: z.boolean().optional().default(false),
  seo: z
    .object({
      metaTitle: z.string().trim().max(160).optional().default(''),
      metaDescription: z.string().trim().max(320).optional().default(''),
      focusKeyword: z.string().trim().max(120).optional().default(''),
      keywords: z.array(z.string().trim()).optional().default([]),
      canonicalUrl: z.string().trim().optional().default(''),
      ogTitle: z.string().trim().max(160).optional().default(''),
      ogDescription: z.string().trim().max(320).optional().default(''),
      ogImage: z.string().trim().optional().default(''),
      twitterTitle: z.string().trim().max(160).optional().default(''),
      twitterDescription: z.string().trim().max(320).optional().default(''),
      twitterImage: z.string().trim().optional().default(''),
      noIndex: z.boolean().optional().default(false),
      noFollow: z.boolean().optional().default(false),
    })
    .optional()
    .default({}),
})

function resolveStatusDates(status, scheduledForInput, existingPost = null) {
  const now = new Date()

  if (status === 'published') {
    return {
      status: 'published',
      publishedAt: existingPost?.publishedAt || now,
      scheduledFor: null,
    }
  }

  if (status === 'scheduled') {
    const parsedDate = scheduledForInput ? new Date(scheduledForInput) : null
    if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
      throw new ApiError(400, 'A valid future scheduled date/time is required')
    }
    if (parsedDate <= now) {
      return {
        status: 'published',
        publishedAt: parsedDate,
        scheduledFor: null,
      }
    }
    return {
      status: 'scheduled',
      publishedAt: null,
      scheduledFor: parsedDate,
    }
  }

  if (status === 'unpublished') {
    return {
      status: 'unpublished',
      publishedAt: existingPost?.publishedAt || null,
      scheduledFor: null,
    }
  }

  return {
    status: 'draft',
    publishedAt: null,
    scheduledFor: null,
  }
}

function normalizeObjectId(id) {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return null
  return id
}

export const getDashboardStats = asyncHandler(async (req, res) => {
  await publishDueScheduledPosts()

  const [
    totalPosts,
    publishedPosts,
    draftPosts,
    scheduledPosts,
    unpublishedPosts,
    totalCategories,
    totalTags,
    totalMedia,
    recentPosts,
    topPosts,
  ] = await Promise.all([
    BlogPost.countDocuments(),
    BlogPost.countDocuments({ status: 'published' }),
    BlogPost.countDocuments({ status: 'draft' }),
    BlogPost.countDocuments({ status: 'scheduled' }),
    BlogPost.countDocuments({ status: 'unpublished' }),
    Category.countDocuments(),
    Tag.countDocuments(),
    MediaAsset.countDocuments(),
    BlogPost.find()
      .sort({ updatedAt: -1 })
      .limit(6)
      .populate('category', 'name slug')
      .select('title slug status publishedAt scheduledFor updatedAt viewsCount isFeatured'),
    BlogPost.find({ status: 'published' })
      .sort({ viewsCount: -1, publishedAt: -1 })
      .limit(5)
      .select('title slug viewsCount publishedAt'),
  ])

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        counts: {
          totalPosts,
          publishedPosts,
          draftPosts,
          scheduledPosts,
          unpublishedPosts,
          totalCategories,
          totalTags,
          totalMedia,
        },
        recentPosts,
        topPosts,
      },
      'Dashboard statistics retrieved'
    )
  )
})

export const listAdminBlogs = asyncHandler(async (req, res) => {
  await publishDueScheduledPosts()

  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15))
  const status = req.query.status?.trim()
  const category = req.query.category?.trim()
  const q = req.query.q?.trim()

  const filter = {}
  if (status && status !== 'all') {
    filter.status = status
  }
  if (category && mongoose.Types.ObjectId.isValid(category)) {
    filter.category = category
  }
  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { slug: { $regex: q, $options: 'i' } },
      { excerpt: { $regex: q, $options: 'i' } },
    ]
  }

  const [posts, total] = await Promise.all([
    BlogPost.find(filter)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('category', 'name slug')
      .populate('tags', 'name slug')
      .select('-contentJson'),
    BlogPost.countDocuments(filter),
  ])

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        posts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
      'Admin blogs retrieved'
    )
  )
})

export const getAdminBlogById = asyncHandler(async (req, res) => {
  await publishDueScheduledPosts()
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid blog ID')
  }

  const post = await BlogPost.findById(id)
    .populate('category', 'name slug')
    .populate('tags', 'name slug')

  if (!post) {
    throw new ApiError(404, 'Blog post not found')
  }

  return res.status(200).json(new ApiResponse(200, { post }, 'Blog retrieved'))
})

export const createBlog = asyncHandler(async (req, res) => {
  const parsed = blogInputSchema.safeParse(req.body)
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid blog data')
  }

  const data = parsed.data
  const slug = await generateUniqueSlug(BlogPost, data.slug || data.title)
  const processed = processArticleHtml(data.contentHtml)
  const statusDates = resolveStatusDates(data.status, data.scheduledFor)

  const validTagIds = (data.tags || []).filter((id) =>
    mongoose.Types.ObjectId.isValid(id)
  )

  const post = await BlogPost.create({
    title: data.title,
    slug,
    excerpt: data.excerpt,
    contentHtml: processed.contentHtml,
    contentJson: data.contentJson,
    headings: processed.headings,
    wordCount: processed.wordCount,
    readingTimeMinutes: processed.readingTimeMinutes,
    featuredImage: {
      url: data.featuredImage?.url || '',
      alt: data.featuredImage?.alt || '',
      caption: data.featuredImage?.caption || '',
      mediaId: normalizeObjectId(data.featuredImage?.mediaId),
    },
    category: normalizeObjectId(data.category),
    tags: validTagIds,
    author: req.user._id,
    authorName: data.authorName || req.user.name,
    authorRole: data.authorRole || req.user.title,
    authorBio: data.authorBio || req.user.bio,
    status: statusDates.status,
    publishedAt: statusDates.publishedAt,
    scheduledFor: statusDates.scheduledFor,
    isFeatured: Boolean(data.isFeatured),
    seo: {
      ...data.seo,
      keywords: (data.seo?.keywords || []).filter(Boolean),
    },
    previewToken: crypto.randomBytes(24).toString('hex'),
    createdBy: req.user._id,
    updatedBy: req.user._id,
  })

  const populated = await BlogPost.findById(post._id)
    .populate('category', 'name slug')
    .populate('tags', 'name slug')

  return res
    .status(201)
    .json(new ApiResponse(201, { post: populated }, 'Blog created successfully'))
})

export const updateBlog = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid blog ID')
  }

  const existing = await BlogPost.findById(id)
  if (!existing) {
    throw new ApiError(404, 'Blog post not found')
  }

  const parsed = blogInputSchema.safeParse(req.body)
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid blog data')
  }

  const data = parsed.data
  const slug = await generateUniqueSlug(
    BlogPost,
    data.slug || data.title,
    existing._id
  )
  const processed = processArticleHtml(data.contentHtml)
  const statusDates = resolveStatusDates(data.status, data.scheduledFor, existing)
  const validTagIds = (data.tags || []).filter((tagId) =>
    mongoose.Types.ObjectId.isValid(tagId)
  )

  existing.title = data.title
  existing.slug = slug
  existing.excerpt = data.excerpt
  existing.contentHtml = processed.contentHtml
  existing.contentJson = data.contentJson
  existing.headings = processed.headings
  existing.wordCount = processed.wordCount
  existing.readingTimeMinutes = processed.readingTimeMinutes
  existing.featuredImage = {
    url: data.featuredImage?.url || '',
    alt: data.featuredImage?.alt || '',
    caption: data.featuredImage?.caption || '',
    mediaId: normalizeObjectId(data.featuredImage?.mediaId),
  }
  existing.category = normalizeObjectId(data.category)
  existing.tags = validTagIds
  if (data.authorName !== undefined) existing.authorName = data.authorName
  if (data.authorRole !== undefined) existing.authorRole = data.authorRole
  if (data.authorBio !== undefined) existing.authorBio = data.authorBio
  existing.status = statusDates.status
  existing.publishedAt = statusDates.publishedAt
  existing.scheduledFor = statusDates.scheduledFor
  existing.isFeatured = Boolean(data.isFeatured)
  existing.seo = {
    ...data.seo,
    keywords: (data.seo?.keywords || []).filter(Boolean),
  }
  if (!existing.previewToken) {
    existing.previewToken = crypto.randomBytes(24).toString('hex')
  }
  existing.updatedBy = req.user._id

  await existing.save()

  const populated = await BlogPost.findById(existing._id)
    .populate('category', 'name slug')
    .populate('tags', 'name slug')

  return res
    .status(200)
    .json(new ApiResponse(200, { post: populated }, 'Blog updated successfully'))
})

export const updateBlogStatus = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid blog ID')
  }

  const schema = z.object({
    status: z.enum(['draft', 'published', 'scheduled', 'unpublished']),
    scheduledFor: z.string().nullable().optional(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) {
    throw new ApiError(400, 'Invalid status payload')
  }

  const post = await BlogPost.findById(id)
  if (!post) {
    throw new ApiError(404, 'Blog post not found')
  }

  const statusDates = resolveStatusDates(
    parsed.data.status,
    parsed.data.scheduledFor,
    post
  )

  post.status = statusDates.status
  post.publishedAt = statusDates.publishedAt
  post.scheduledFor = statusDates.scheduledFor
  post.updatedBy = req.user._id
  await post.save()

  return res
    .status(200)
    .json(new ApiResponse(200, { post }, 'Blog status updated'))
})

export const duplicateBlog = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid blog ID')
  }

  const source = await BlogPost.findById(id).lean()
  if (!source) {
    throw new ApiError(404, 'Blog post not found')
  }

  const copyTitle = `${source.title} (Copy)`
  const copySlug = await generateUniqueSlug(BlogPost, `${source.slug}-copy`)

  const duplicated = await BlogPost.create({
    title: copyTitle,
    slug: copySlug,
    excerpt: source.excerpt,
    contentHtml: source.contentHtml,
    contentJson: source.contentJson,
    headings: source.headings,
    wordCount: source.wordCount,
    readingTimeMinutes: source.readingTimeMinutes,
    featuredImage: source.featuredImage,
    category: source.category,
    tags: source.tags,
    author: req.user._id,
    authorName: source.authorName,
    authorRole: source.authorRole,
    authorBio: source.authorBio,
    status: 'draft',
    publishedAt: null,
    scheduledFor: null,
    isFeatured: false,
    seo: {
      ...source.seo,
      canonicalUrl: '',
    },
    previewToken: crypto.randomBytes(24).toString('hex'),
    createdBy: req.user._id,
    updatedBy: req.user._id,
  })

  return res
    .status(201)
    .json(new ApiResponse(201, { post: duplicated }, 'Blog duplicated as draft'))
})

export const deleteBlog = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid blog ID')
  }

  const deleted = await BlogPost.findByIdAndDelete(id)
  if (!deleted) {
    throw new ApiError(404, 'Blog post not found')
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Blog deleted successfully'))
})
