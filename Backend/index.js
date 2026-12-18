import dotenv from 'dotenv'
import { app } from './src/app.js'
import { connectDb, disconnectDb } from './src/config/connectDb.js'
import { ensureDefaultSeed } from './src/scripts/seedAdmin.js'
import { startPublishScheduler } from './src/services/scheduler.service.js'

dotenv.config()

const PORT = process.env.PORT || 5000

connectDb()
  .then(async () => {
    if (
      process.env.NODE_ENV !== 'production' &&
      process.env.USE_IN_MEMORY_DB === 'true'
    ) {
      await ensureDefaultSeed()
    }
    startPublishScheduler()
    const server = app.listen(PORT, () => {
      console.log(`Server running on port: ${PORT}`)
    })

    const shutdown = async () => {
      server.close(async () => {
        await disconnectDb()
        process.exit(0)
      })
    }
    process.on('SIGINT', shutdown)
    process.on('SIGTERM', shutdown)
  })
  .catch((err) => {
    console.error('Startup error:', err)
    process.exit(1)
  })
