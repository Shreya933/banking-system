import { Router } from 'express'
import { requireAuth, type AuthedRequest } from '../middleware/auth.js'
import { getDashboardForAuth } from '../services/dashboardService.js'

export const dashboardRouter = Router()

dashboardRouter.use(requireAuth)

dashboardRouter.get('/', async (req: AuthedRequest, res, next) => {
  try {
    const data = await getDashboardForAuth(req.auth!)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})
