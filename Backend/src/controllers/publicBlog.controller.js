import { BlogPost } from '../models/blogPost.model.js'
import { Category } from '../models/category.model.js'
import { Tag } from '../models/tag.model.js'
import { ApiError } from '../utils/apiError.js'
import { ApiResponse } from '../utils/apiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'
import { publishDueScheduledPosts } from '../services/scheduler.service.js'
import { ensureGlobalSettings } from './settings.controller.js'

export const listPublicBlogs = asyncHandler(async (req, res) => {
  await publishDueScheduledPosts()
  const settings = await ensureGlobalSettings()

  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(
    24,
    Math.max(1, Number(req.query.limit) || settings.postsPerPage || 9)
  )
  const q = req.query.q?.trim()
  const categorySlug = req.query.category?.trim()
  const tagSlug = req.query.tag?.trim()

  const filter = { status: 'published' }

  if (categorySlug && categorySlug !== 'all') {
    const categoryDoc = await Category.findOne({ slug: categorySlug }).lean()
    if (!categoryDoc) {
      return res.status(200).json(
        new ApiResponse(
          200,
          {
            posts: [],
            featuredPost: null,
            categories: await Category.find().sort({ sortOrder: 1, name: 1 }).lean(),
            pagination: { page, limit, total: 0, totalPages: 1 },
          },
          'Blogs retrieved'
        )
      )
    }
    filter.category = categoryDoc._id
  }

  if (tagSlug) {
    const tagDoc = await Tag.findOne({ slug: tagSlug }).lean()
    if (!tagDoc) {
      return res.status(200).json(
        new ApiResponse(
          200,
          {
            posts: [],
            featuredPost: null,
            categories: await Category.find().sort({ sortOrder: 1, name: 1 }).lean(),
            pagination: { page, limit, total: 0, totalPages: 1 },
          },
          'Blogs retrieved'
        )
      )
    }
    filter.tags = tagDoc._id
  }

  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { excerpt: { $regex: q, $options: 'i' } },
      { 'seo.keywords': { $regex: q, $options: 'i' } },
    ]
  }

  const [posts, total, featuredPost, categories] = await Promise.all([
    BlogPost.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('category', 'name slug')
      .populate('tags', 'name slug')
      .select('-contentHtml -contentJson -previewToken'),
    BlogPost.countDocuments(filter),
    !q && !categorySlug && !tagSlug && page === 1
      ? BlogPost.findOne({ status: 'published', isFeatured: true })
          .sort({ publishedAt: -1 })
          .populate('category', 'name slug')
          .populate('tags', 'name slug')
          .select('-contentHtml -contentJson -previewToken')
      : null,
    Category.find().sort({ sortOrder: 1, name: 1 }).lean(),
  ])

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        posts,
        featuredPost,
        categories,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
      'Public blogs retrieved'
    )
  )
})

export const getPublicBlogBySlug = asyncHandler(async (req, res) => {
  await publishDueScheduledPosts()
  const { slug } = req.params
  const previewToken = req.query.previewToken?.trim()

  const post = await BlogPost.findOne({ slug })
    .populate('category', 'name slug description')
    .populate('tags', 'name slug')

  if (!post) {
    throw new ApiError(404, 'Article not found')
  }

  const isPreview =
    Boolean(previewToken) &&
    Boolean(post.previewToken) &&
    previewToken === post.previewToken

  if (post.status !== 'published' && !isPreview) {
    throw new ApiError(404, 'Article not found')
  }

  if (!isPreview) {
    await BlogPost.updateOne({ _id: post._id }, { $inc: { viewsCount: 1 } })
  }

  const relatedFilter = {
    _id: { $ne: post._id },
    status: 'published',
  }
  if (post.category?._id) {
    relatedFilter.category = post.category._id
  }

  let relatedPosts = await BlogPost.find(relatedFilter)
    .sort({ publishedAt: -1 })
    .limit(3)
    .populate('category', 'name slug')
    .select('title slug excerpt featuredImage publishedAt readingTimeMinutes category authorName')

  if (relatedPosts.length < 3) {
    const excludeIds = [post._id, ...relatedPosts.map((p) => p._id)]
    const fallbackPosts = await BlogPost.find({
      _id: { $nin: excludeIds },
      status: 'published',
    })
      .sort({ publishedAt: -1 })
      .limit(3 - relatedPosts.length)
      .populate('category', 'name slug')
      .select('title slug excerpt featuredImage publishedAt readingTimeMinutes category authorName')
    relatedPosts = [...relatedPosts, ...fallbackPosts]
  }

  const postObj = post.toObject()
  delete postObj.previewToken
  delete postObj.contentJson

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        post: postObj,
        relatedPosts,
        isPreview,
      },
      'Article retrieved'
    )
  )
})

export const listPublicCategories = asyncHandler(async (req, res) => {
  await publishDueScheduledPosts()
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean()
  const counts = await BlogPost.aggregate([
    { $match: { status: 'published', category: { $ne: null } } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ])
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]))

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        categories: categories.map((c) => ({
          ...c,
          postCount: countMap.get(String(c._id)) || 0,
        })),
      },
      'Public categories retrieved'
    )
  )
})

export const getPublicCategoryBySlug = asyncHandler(async (req, res) => {
  await publishDueScheduledPosts()
  const { slug } = req.params
  const settings = await ensureGlobalSettings()

  const category = await Category.findOne({ slug }).lean()
  if (!category) {
    throw new ApiError(404, 'Category not found')
  }

  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(
    24,
    Math.max(1, Number(req.query.limit) || settings.postsPerPage || 9)
  )

  const filter = { status: 'published', category: category._id }
  const [posts, total, allCategories] = await Promise.all([
    BlogPost.find(filter)
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('category', 'name slug')
      .populate('tags', 'name slug')
      .select('-contentHtml -contentJson -previewToken'),
    BlogPost.countDocuments(filter),
    Category.find().sort({ sortOrder: 1, name: 1 }).lean(),
  ])

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        category,
        categories: allCategories,
        posts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
      'Category blogs retrieved'
    )
  )
})

export const listPublicTags = asyncHandler(async (req, res) => {
  const tags = await Tag.find().sort({ name: 1 }).lean()
  return res.status(200).json(new ApiResponse(200, { tags }, 'Tags retrieved'))
})

export const getPublicSettings = asyncHandler(async (req, res) => {
  const settings = await ensureGlobalSettings()
  return res
    .status(200)
    .json(new ApiResponse(200, { settings }, 'Public settings retrieved'))
})

export const getSitemapEntries = asyncHandler(async (req, res) => {
  await publishDueScheduledPosts()

  const [posts, categoriesWithPosts] = await Promise.all([
    BlogPost.find({
      status: 'published',
      'seo.noIndex': { $ne: true },
    })
      .sort({ publishedAt: -1 })
      .select('slug updatedAt publishedAt')
      .lean(),
    BlogPost.distinct('category', {
      status: 'published',
      'seo.noIndex': { $ne: true },
      category: { $ne: null },
    }),
  ])

  const categories = await Category.find({ _id: { $in: categoriesWithPosts } })
    .select('slug updatedAt')
    .lean()

  return res.status(200).json(
    new ApiResponse(
      200,
      { posts, categories },
      'Indexable sitemap entries retrieved'
    )
  )
})
