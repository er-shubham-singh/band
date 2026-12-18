import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import dotenv from 'dotenv'
import { authRouter } from './routes/auth.routes.js'
import { adminRoutes } from './routes/admin.routes.js'
import { publicRoutes } from './routes/public.routes.js'
import { errorHandler } from './middlewares/errorHandler.js'
import { ApiError } from './utils/apiError.js'

dotenv.config()

const app = express()

const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'https://greatpopularband.com',
  'https://www.greatpopularband.com',
]

const envOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean)

const allowedOrigins = Array.from(
  new Set([...DEFAULT_ALLOWED_ORIGINS, ...envOrigins])
)

app.set('trust proxy', 1)

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
)

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true)
      }
      const normalized = origin.trim().replace(/\/+$/, '')
      if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
        return callback(null, true)
      }
      console.warn(`[CORS] Rejected origin: ${origin}`)
      return callback(new ApiError(403, 'Not allowed by CORS'))
    },
    credentials: true,
  })
)

app.use(cookieParser())
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true, limit: '2mb' }))

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Great Popular Band API is running',
  })
})

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok' })
})

app.use('/api/admin/auth', authRouter)
app.use('/api/admin', adminRoutes)
app.use('/api', publicRoutes)

app.use(errorHandler)

export { app }
