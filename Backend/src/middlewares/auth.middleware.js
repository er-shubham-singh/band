import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
import { AdminUser } from '../models/adminUser.model.js'

dotenv.config()

export const verifyJwt = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization')
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : null

    const token = req.cookies?.accessToken || bearerToken

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized access',
      })
    }

    const secret = process.env.ACCESS_TOKEN_SECRET
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Server authentication secret is not configured',
      })
    }

    const decodedToken = jwt.verify(token, secret)
    const user = await AdminUser.findById(decodedToken?._id).select('-passwordHash')

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or inactive admin session',
      })
    }

    req.user = user
    return next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message || 'Invalid token',
    })
  }
}

export const requireAdmin = (req, res, next) => {
  if (!req.user || !['admin', 'editor'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: admin privileges required',
    })
  }
  return next()
}
