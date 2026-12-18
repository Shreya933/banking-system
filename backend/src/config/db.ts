import mongoose from 'mongoose'
import { env } from './env.js'

let isConnecting = false

/**
 * Production-oriented MongoDB connection for CBMS.
 * - Single shared connection (mongoose default pool)
 * - Explicit DB name
 * - Fail fast on initial connect
 * - Safe reconnect logging for ops visibility
 */
export async function connectDatabase(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose
  }

  if (isConnecting) {
    await new Promise<void>((resolve, reject) => {
      const onConnected = () => {
        cleanup()
        resolve()
      }
      const onError = (err: Error) => {
        cleanup()
        reject(err)
      }
      const cleanup = () => {
        mongoose.connection.off('connected', onConnected)
        mongoose.connection.off('error', onError)
      }
      mongoose.connection.once('connected', onConnected)
      mongoose.connection.once('error', onError)
    })
    return mongoose
  }

  isConnecting = true

  mongoose.set('strictQuery', true)

  mongoose.connection.on('connected', () => {
    console.info(`[db] Connected to MongoDB (${env.mongodbDbName})`)
  })

  mongoose.connection.on('error', (err) => {
    console.error('[db] MongoDB connection error:', err.message)
  })

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected')
  })

  try {
    // Prefer a non-SRV URI on Windows if Node's querySrv DNS fails for mongodb+srv.
    await mongoose.connect(env.mongodbUri, {
      dbName: env.mongodbDbName,
      serverSelectionTimeoutMS: 15_000,
      maxPoolSize: 20,
      minPoolSize: 2,
      retryWrites: true,
    })
    return mongoose
  } finally {
    isConnecting = false
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 0) return
  await mongoose.disconnect()
  console.info('[db] MongoDB connection closed')
}

export function getDbHealth(): {
  readyState: number
  readyStateLabel: string
  dbName: string | undefined
} {
  const labels: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  }
  const readyState = mongoose.connection.readyState
  return {
    readyState,
    readyStateLabel: labels[readyState] ?? 'unknown',
    dbName: mongoose.connection.name,
  }
}
