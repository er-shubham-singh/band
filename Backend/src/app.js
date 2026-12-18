import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import dotenv from 'dotenv'
import { authRouter } from './routes/auth.routes.js'
import { adminRoutes } from './routes/admin.routes.js'
import { publicRoutes } from './routes/public.routes.js'
import { errorHandler } from './middlewares/errorHandler.js'

dotenv.config()

const app = express()

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

app.set('trust proxy', 1)

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
)

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error('Not allowed by CORS'))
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
