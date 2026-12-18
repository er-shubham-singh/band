import { Router } from 'express'
import {
  getPublicBlogBySlug,
  getPublicCategoryBySlug,
  getPublicSettings,
  getSitemapEntries,
  listPublicBlogs,
  listPublicCategories,
  listPublicTags,
} from '../controllers/publicBlog.controller.js'
import { streamGridFsFile } from '../controllers/media.controller.js'
import { getPublicWebsiteImages } from '../controllers/websiteImage.controller.js'

const publicRoutes = Router()

publicRoutes.get('/public/blogs', listPublicBlogs)
publicRoutes.get('/public/blogs/:slug', getPublicBlogBySlug)
publicRoutes.get('/public/categories', listPublicCategories)
publicRoutes.get('/public/categories/:slug', getPublicCategoryBySlug)
publicRoutes.get('/public/tags', listPublicTags)
publicRoutes.get('/public/settings', getPublicSettings)
publicRoutes.get('/public/sitemap-entries', getSitemapEntries)
publicRoutes.get('/public/website-images', getPublicWebsiteImages)

// Persistent GridFS media delivery route
publicRoutes.get('/media/file/:id', streamGridFsFile)

export { publicRoutes }
