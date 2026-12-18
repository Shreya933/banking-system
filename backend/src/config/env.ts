import { config as loadEnv } from 'dotenv'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('../..', import.meta.url))
loadEnv({ path: resolve(rootDir, '.env') })

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 5000),
  mongodbUri: required('MONGODB_URI', 'mongodb://127.0.0.1:27017/cbms'),
  mongodbDbName: process.env.MONGODB_DB_NAME ?? 'cbms',
  jwtSecret: required('JWT_SECRET', 'cbms-dev-change-me-in-production'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  isProd: (process.env.NODE_ENV ?? 'development') === 'production',
} as const
