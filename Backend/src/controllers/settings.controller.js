import { z } from 'zod'
import { SiteSettings } from '../models/siteSettings.model.js'
import { ApiError } from '../utils/apiError.js'
import { ApiResponse } from '../utils/apiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'

const settingsSchema = z.object({
  siteName: z.string().trim().min(2).max(120).optional(),
  siteUrl: z.string().trim().url('Site URL must be a valid URL').optional(),
  blogTitle: z.string().trim().max(160).optional(),
  blogDescription: z.string().trim().max(500).optional(),
  defaultMetaTitle: z.string().trim().max(160).optional(),
  defaultMetaDescription: z.string().trim().max(320).optional(),
  defaultKeywords: z.array(z.string().trim()).optional(),
  defaultOgImage: z.string().trim().optional(),
  twitterHandle: z.string().trim().max(80).optional(),
  organizationName: z.string().trim().max(120).optional(),
  organizationLogo: z.string().trim().optional(),
  contactPhone: z.string().trim().max(40).optional(),
  contactEmail: z.string().trim().email().optional(),
  postsPerPage: z.number().int().min(3).max(24).optional(),
  robotsIndexSite: z.boolean().optional(),
})

export async function ensureGlobalSettings() {
  let settings = await SiteSettings.findOne({ key: 'global' })
  if (!settings) {
    settings = await SiteSettings.create({ key: 'global' })
  }
  return settings
}

export const getAdminSettings = asyncHandler(async (req, res) => {
  const settings = await ensureGlobalSettings()
  return res
    .status(200)
    .json(new ApiResponse(200, { settings }, 'SEO settings retrieved'))
})

export const updateAdminSettings = asyncHandler(async (req, res) => {
  const parsed = settingsSchema.safeParse(req.body)
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid settings payload')
  }

  const settings = await ensureGlobalSettings()
  Object.assign(settings, parsed.data, { updatedBy: req.user._id })
  await settings.save()

  return res
    .status(200)
    .json(new ApiResponse(200, { settings }, 'SEO settings updated'))
})
