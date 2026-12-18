import mongoose from 'mongoose'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const adminUserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'editor'],
      default: 'admin',
    },
    title: {
      type: String,
      trim: true,
      default: 'Editorial Team',
    },
    bio: {
      type: String,
      trim: true,
      default:
        'Wedding procession and royal Baraat specialists sharing heritage insights, planning guides, and celebration stories since 1990.',
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: '/image.png',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

adminUserSchema.methods.comparePassword = async function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash)
}

adminUserSchema.methods.generateAccessToken = function () {
  const secret = process.env.ACCESS_TOKEN_SECRET
  if (!secret) {
    throw new Error('ACCESS_TOKEN_SECRET is not configured')
  }
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      role: this.role,
      name: this.name,
    },
    secret,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '7d' }
  )
}

export const AdminUser =
  mongoose.models.AdminUser || mongoose.model('AdminUser', adminUserSchema)
