import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, requireRole, type AuthedRequest } from '../middleware/auth.js'
import { AppError } from '../utils/AppError.js'
import { decideKyc, listKycForManager } from '../services/kycService.js'

export const kycRouter = Router()

kycRouter.use(requireAuth)

kycRouter.get('/', requireRole('manager'), async (req: AuthedRequest, res, next) => {
  try {
    if (!req.auth?.bankId || !req.auth.branchId) {
      throw new AppError('Branch scope missing.', 403, 'FORBIDDEN')
    }
    const data = await listKycForManager(req.auth.bankId, req.auth.branchId)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

kycRouter.post('/:kycId/decide', requireRole('manager'), async (req: AuthedRequest, res, next) => {
  try {
    if (!req.auth?.bankId || !req.auth.branchId) {
      throw new AppError('Branch scope missing.', 403, 'FORBIDDEN')
    }
    const body = z
      .object({
        decision: z.enum(['Approved', 'Rejected', 'Under Review', 'Resubmission Required']),
        notes: z.string().optional(),
        openAccountOnApprove: z.boolean().optional(),
        openingBalanceRupees: z.number().min(0).optional(),
      })
      .parse(req.body)

    const data = await decideKyc({
      kycId: String(req.params.kycId),
      ...body,
      managerBankId: req.auth.bankId,
      managerBranchId: req.auth.branchId,
      actorUserId: req.auth.sub,
      actorEmail: req.auth.email,
      ip: req.ip,
    })
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})
