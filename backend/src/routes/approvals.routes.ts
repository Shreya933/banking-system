import { Router } from 'express'
import { requireAuth, requireRole, type AuthedRequest } from '../middleware/auth.js'
import { getManagerApprovalQueue, listBranchCustomers } from '../services/approvalsService.js'

export const approvalsRouter = Router()

approvalsRouter.use(requireAuth)
approvalsRouter.use(requireRole('manager'))

approvalsRouter.get('/queue', async (req: AuthedRequest, res, next) => {
  try {
    const data = await getManagerApprovalQueue(req.auth!)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

approvalsRouter.get('/customers', async (req: AuthedRequest, res, next) => {
  try {
    const data = await listBranchCustomers(req.auth!)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})
