import { createApp } from './app.js'
import { connectDatabase, disconnectDatabase, getDbHealth } from './config/db.js'
import { env } from './config/env.js'

async function main() {
  console.info(`[boot] CBMS backend starting (${env.nodeEnv})`)
  await connectDatabase()

  const health = getDbHealth()
  console.info(`[boot] Database ready: ${health.readyStateLabel} → ${health.dbName}`)

  const app = createApp()
  const server = app.listen(env.port, () => {
    console.info(`[boot] API listening on http://localhost:${env.port}`)
    console.info(
      '[boot] Routes: /api/health /api/auth /api/accounts /api/transfers /api/kyc /api/loans /api/approvals /api/dashboard',
    )
  })

  const shutdown = async (signal: string) => {
    console.info(`[boot] Received ${signal}, shutting down…`)
    server.close(async () => {
      await disconnectDatabase()
      process.exit(0)
    })
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
}

main().catch(async (err) => {
  console.error('[boot] Failed to start backend:', err)
  try {
    await disconnectDatabase()
  } catch {
    // ignore
  }
  process.exit(1)
})
