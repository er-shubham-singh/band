import crypto from 'crypto'
import bcrypt from 'bcrypt'
import { z } from 'zod'
import { AdminUser } from '../models/adminUser.model.js'
import { ApiError } from '../utils/apiError.js'
import { ApiResponse } from '../utils/apiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
})

const bootstrapSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  bootstrapSecret: z.string().optional(),
})

function buildCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'lax' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  }
}

export const getBootstrapStatus = asyncHandler(async (req, res) => {
  const count = await AdminUser.countDocuments()
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        needsSetup: count === 0,
        requiresBootstrapSecret: Boolean(process.env.ADMIN_BOOTSTRAP_SECRET),
      },
      'Auth status retrieved'
    )
  )
})

export const bootstrapAdmin = asyncHandler(async (req, res) => {
  const existingCount = await AdminUser.countDocuments()
  if (existingCount > 0) {
    throw new ApiError(
      403,
      'Admin account already exists. Please sign in with your credentials.'
    )
  }

  const parsed = bootstrapSchema.safeParse(req.body)
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid input')
  }

  const expectedSecret = process.env.ADMIN_BOOTSTRAP_SECRET
  if (expectedSecret) {
    const provided =
      req.header('x-bootstrap-secret') || parsed.data.bootstrapSecret || ''
    const a = Buffer.from(provided)
    const b = Buffer.from(expectedSecret)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new ApiError(403, 'Invalid bootstrap secret')
    }
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12)
  const admin = await AdminUser.create({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    passwordHash,
    role: 'admin',
    lastLoginAt: new Date(),
  })

  const token = admin.generateAccessToken()
  const safeUser = {
    _id: admin._id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    title: admin.title,
    bio: admin.bio,
    avatarUrl: admin.avatarUrl,
  }

  return res
    .status(201)
    .cookie('accessToken', token, buildCookieOptions())
    .json(
      new ApiResponse(
        201,
        { user: safeUser, accessToken: token },
        'Initial admin account created'
      )
    )
})

export const loginAdmin = asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid credentials')
  }

  const { email, password } = parsed.data
  const admin = await AdminUser.findOne({ email: email.toLowerCase() }).select(
    '+passwordHash'
  )

  if (!admin || !admin.isActive) {
    throw new ApiError(401, 'Invalid email or password')
  }

  const isValid = await admin.comparePassword(password)
  if (!isValid) {
    throw new ApiError(401, 'Invalid email or password')
  }

  admin.lastLoginAt = new Date()
  await admin.save({ validateBeforeSave: false })

  const token = admin.generateAccessToken()
  const safeUser = {
    _id: admin._id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    title: admin.title,
    bio: admin.bio,
    avatarUrl: admin.avatarUrl,
  }

  return res
    .status(200)
    .cookie('accessToken', token, buildCookieOptions())
    .json(
      new ApiResponse(
        200,
        { user: safeUser, accessToken: token },
        'Logged in successfully'
      )
    )
})

export const logoutAdmin = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .clearCookie('accessToken', { path: '/' })
    .json(new ApiResponse(200, {}, 'Logged out successfully'))
})

export const getCurrentAdmin = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, { user: req.user }, 'Authenticated admin'))
})
