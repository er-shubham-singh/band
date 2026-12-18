import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import {
  bootstrapAdmin,
  getBootstrapStatus,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
} from '../controllers/auth.controller.js'
import { requireAdmin, verifyJwt } from '../middlewares/auth.middleware.js'

const authRouter = Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
})

authRouter.get('/status', getBootstrapStatus)
authRouter.post('/bootstrap', authLimiter, bootstrapAdmin)
authRouter.post('/login', authLimiter, loginAdmin)
authRouter.post('/logout', logoutAdmin)
authRouter.get('/me', verifyJwt, requireAdmin, getCurrentAdmin)

export { authRouter }
