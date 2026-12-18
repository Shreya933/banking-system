import { connectDatabase, disconnectDatabase, getDbHealth } from '../config/db.js'

async function ping() {
  await connectDatabase()
  const health = getDbHealth()
  console.info('MongoDB ping OK:', health)
  await disconnectDatabase()
}

ping().catch(async (err) => {
  console.error('MongoDB ping failed:', err)
  try {
    await disconnectDatabase()
  } catch {
    // ignore
  }
  process.exit(1)
})
