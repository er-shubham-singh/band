import { app } from '../src/app.js'
import { connectDb } from '../src/config/connectDb.js'

export default async function handler(req, res) {
  try {
    await connectDb()
    return app(req, res)
  } catch (err) {
    console.error('[Backend Serverless] Request failed:', err.message)
    return res.status(503).json({
      success: false,
      message: 'Database connection unavailable',
    })
  }
}
