import { Router } from 'express'
import { getDbHealth } from '../config/db.js'

export const healthRouter = Router()

healthRouter.get('/health', (_req, res) => {
  const db = getDbHealth()
  res.json({
    success: true,
    service: 'cbms-backend',
    db,
  })
})
