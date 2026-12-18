import fs from 'fs'
import path from 'path'
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

let memoryServer = null

function findLocalMongodBinary() {
  const binDir = path.resolve(
    process.cwd(),
    'node_modules',
    'mongodb-memory-server',
    'mongodb-binaries'
  )
  if (!fs.existsSync(binDir)) return null
  const entries = fs.readdirSync(binDir)
  const exe = entries.find((name) => name.startsWith('mongod') && name.endsWith('.exe'))
  return exe ? path.join(binDir, exe) : null
}

const connectDb = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  if (globalThis.__gpbMongoosePromise) {
    return globalThis.__gpbMongoosePromise
  }

  const dbName = process.env.DB_NAME || 'great_popular_band'

  const connectPromise = (async () => {
    let uri = process.env.MONGO_URI

    if (
      process.env.NODE_ENV !== 'production' &&
      process.env.USE_IN_MEMORY_DB === 'true'
    ) {
      const { MongoMemoryServer } = await import('mongodb-memory-server')
      const dbPath = path.resolve(process.cwd(), '.mongo-local-data')
      fs.mkdirSync(dbPath, { recursive: true })
      const localBinary = findLocalMongodBinary()
      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbPath,
          storageEngine: 'wiredTiger',
        },
        ...(localBinary
          ? { binary: { systemBinary: localBinary } }
          : {
              binary: {
                downloadDir: path.resolve(process.cwd(), '.mongo-binaries'),
              },
            }),
      })
      uri = memoryServer.getUri()
      console.log(`Started local MongoDB dev instance at ${dbPath}`)
    }

    if (!uri) {
      throw new Error('MONGO_URI environment variable is not defined')
    }

    await mongoose.connect(uri, { dbName })
    console.log(`MongoDB connected successfully to database: ${dbName}`)
    return mongoose.connection
  })()

  globalThis.__gpbMongoosePromise = connectPromise
  try {
    return await connectPromise
  } catch (err) {
    globalThis.__gpbMongoosePromise = null
    console.error('MongoDB connection failed:', err.message)
    throw err
  }
}

const disconnectDb = async () => {
  globalThis.__gpbMongoosePromise = null
  await mongoose.disconnect()
  if (memoryServer) {
    await memoryServer.stop()
    memoryServer = null
  }
}

export { connectDb, disconnectDb }
