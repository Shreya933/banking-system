import { Router } from 'express'
import { requireAuth, requireRole, type AuthedRequest } from '../middleware/auth.js'
import {
  listAccountsForAuth,
  listTransferDirectory,
  listTransactionsForAccount,
} from '../services/accountService.js'

export const accountsRouter = Router()

accountsRouter.use(requireAuth)

accountsRouter.get('/', async (req: AuthedRequest, res, next) => {
  try {
    const data = await listAccountsForAuth(req.auth!)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

accountsRouter.get('/directory', async (req: AuthedRequest, res, next) => {
  try {
    const data = await listTransferDirectory(req.auth!)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

accountsRouter.get('/:accountId/transactions', async (req: AuthedRequest, res, next) => {
  try {
    const data = await listTransactionsForAccount(String(req.params.accountId), req.auth!)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

accountsRouter.get(
  '/scope/admin-all',
  requireRole('admin'),
  async (req: AuthedRequest, res, next) => {
    try {
      const data = await listAccountsForAuth(req.auth!)
      res.json({ success: true, data })
    } catch (err) {
      next(err)
    }
  },
)
