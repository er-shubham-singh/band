import { Router } from 'express'
import { requireAdmin, verifyJwt } from '../middlewares/auth.middleware.js'
import { imageUpload } from '../middlewares/upload.middleware.js'
import {
  createBlog,
  deleteBlog,
  duplicateBlog,
  getAdminBlogById,
  getDashboardStats,
  listAdminBlogs,
  updateBlog,
  updateBlogStatus,
} from '../controllers/adminBlog.controller.js'
import {
  createCategory,
  createTag,
  deleteCategory,
  deleteTag,
  listCategories,
  listTags,
  updateCategory,
  updateTag,
} from '../controllers/taxonomy.controller.js'
import {
  deleteMedia,
  listMedia,
  updateMedia,
  uploadMedia,
} from '../controllers/media.controller.js'
import {
  getAdminSettings,
  updateAdminSettings,
} from '../controllers/settings.controller.js'
import {
  cancelWebsiteImageChanges,
  getWebsiteImageById,
  listWebsiteImages,
  publishWebsiteImageChanges,
  restoreWebsiteImageVersion,
  stageWebsiteImageChanges,
  uploadWebsiteImageFile,
} from '../controllers/websiteImage.controller.js'

const adminRoutes = Router()

adminRoutes.use(verifyJwt, requireAdmin)

// Dashboard
adminRoutes.get('/dashboard/stats', getDashboardStats)

// Blogs
adminRoutes.get('/blogs', listAdminBlogs)
adminRoutes.post('/blogs', createBlog)
adminRoutes.get('/blogs/:id', getAdminBlogById)
adminRoutes.put('/blogs/:id', updateBlog)
adminRoutes.patch('/blogs/:id/status', updateBlogStatus)
adminRoutes.post('/blogs/:id/duplicate', duplicateBlog)
adminRoutes.delete('/blogs/:id', deleteBlog)

// Categories
adminRoutes.get('/categories', listCategories)
adminRoutes.post('/categories', createCategory)
adminRoutes.put('/categories/:id', updateCategory)
adminRoutes.delete('/categories/:id', deleteCategory)

// Tags
adminRoutes.get('/tags', listTags)
adminRoutes.post('/tags', createTag)
adminRoutes.put('/tags/:id', updateTag)
adminRoutes.delete('/tags/:id', deleteTag)

// Media
adminRoutes.get('/media', listMedia)
adminRoutes.post('/media/upload', imageUpload.single('file'), uploadMedia)
adminRoutes.put('/media/:id', imageUpload.single('file'), updateMedia)
adminRoutes.delete('/media/:id', deleteMedia)

// Global SEO Settings
adminRoutes.get('/settings', getAdminSettings)
adminRoutes.put('/settings', updateAdminSettings)

// Website Image Management
adminRoutes.get('/website-images', listWebsiteImages)
adminRoutes.post('/website-images/upload', imageUpload.single('file'), uploadWebsiteImageFile)
adminRoutes.get('/website-images/:id', getWebsiteImageById)
adminRoutes.put('/website-images/:id/stage', stageWebsiteImageChanges)
adminRoutes.post('/website-images/:id/publish', publishWebsiteImageChanges)
adminRoutes.post('/website-images/:id/cancel', cancelWebsiteImageChanges)
adminRoutes.post('/website-images/:id/restore', restoreWebsiteImageVersion)

export { adminRoutes }
