import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, requireRole, type AuthedRequest } from '../middleware/auth.js'
import { AppError } from '../utils/AppError.js'
import {
  confirmTransferOtp,
  decideTransfer,
  initiateTransfer,
  listTransfersForAuth,
} from '../services/transferService.js'

export const transfersRouter = Router()

transfersRouter.use(requireAuth)

transfersRouter.get('/', async (req: AuthedRequest, res, next) => {
  try {
    const data = await listTransfersForAuth(req.auth!)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

transfersRouter.post('/initiate', requireRole('customer'), async (req: AuthedRequest, res, next) => {
  try {
    if (!req.auth?.customerId) throw new AppError('Customer scope missing.', 403, 'FORBIDDEN')
    const body = z
      .object({
        fromAccountId: z.string().min(1),
        toAccountNumber: z.string().min(4),
        amountRupees: z.number().positive(),
        remarks: z.string().optional(),
        idempotencyKey: z.string().min(8),
      })
      .parse(req.body)

    const result = await initiateTransfer({
      ...body,
      customerId: req.auth.customerId,
      actorUserId: req.auth.sub,
      actorEmail: req.auth.email,
      ip: req.ip,
    })
    res.status(201).json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
})

transfersRouter.post('/confirm-otp', requireRole('customer'), async (req: AuthedRequest, res, next) => {
  try {
    if (!req.auth?.customerId) throw new AppError('Customer scope missing.', 403, 'FORBIDDEN')
    const body = z
      .object({
        transferId: z.string().min(1),
        otp: z.string().length(6),
      })
      .parse(req.body)

    const data = await confirmTransferOtp({
      ...body,
      customerId: req.auth.customerId,
      actorUserId: req.auth.sub,
      actorEmail: req.auth.email,
      ip: req.ip,
    })
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

transfersRouter.post('/:transferId/decide', requireRole('manager'), async (req: AuthedRequest, res, next) => {
  try {
    if (!req.auth?.bankId || !req.auth.branchId) {
      throw new AppError('Branch scope missing.', 403, 'FORBIDDEN')
    }
    const body = z
      .object({
        decision: z.enum(['Approve', 'Reject', 'Hold']),
      })
      .parse(req.body)

    const data = await decideTransfer({
      transferId: String(req.params.transferId),
      decision: body.decision,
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
