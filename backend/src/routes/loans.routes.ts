import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, requireRole, type AuthedRequest } from '../middleware/auth.js'
import { AppError } from '../utils/AppError.js'
import { applyLoan, decideLoan, listLoansForAuth, payLoanEmi } from '../services/loanService.js'

export const loansRouter = Router()

loansRouter.use(requireAuth)

loansRouter.get('/', async (req: AuthedRequest, res, next) => {
  try {
    const data = await listLoansForAuth(req.auth!)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

loansRouter.post('/apply', requireRole('customer'), async (req: AuthedRequest, res, next) => {
  try {
    if (!req.auth?.customerId) throw new AppError('Customer scope missing.', 403, 'FORBIDDEN')
    const body = z
      .object({
        category: z.enum(['Personal Loan', 'Home Loan', 'Education Loan', 'Vehicle Loan']),
        amountRupees: z.number().positive(),
      })
      .parse(req.body)

    const data = await applyLoan({
      ...body,
      customerId: req.auth.customerId,
      actorUserId: req.auth.sub,
      actorEmail: req.auth.email,
      ip: req.ip,
    })
    res.status(201).json({ success: true, data })
  } catch (err) {
    next(err)
  }
})

loansRouter.post('/:loanId/pay-emi', requireRole('customer'), async (req: AuthedRequest, res, next) => {
  try {
    if (!req.auth?.customerId) throw new AppError('Customer scope missing.', 403, 'FORBIDDEN')
    const body = z
      .object({
        fromAccountId: z.string().min(1),
      })
      .parse(req.body)

    const data = await payLoanEmi({
      loanId: String(req.params.loanId),
      fromAccountId: body.fromAccountId,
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

loansRouter.post('/:loanId/decide', requireRole('manager'), async (req: AuthedRequest, res, next) => {
  try {
    if (!req.auth?.bankId || !req.auth.branchId) {
      throw new AppError('Branch scope missing.', 403, 'FORBIDDEN')
    }
    const body = z
      .object({
        decision: z.enum(['Approved', 'Rejected', 'Escalated', 'Under Review']),
        notes: z.string().optional(),
      })
      .parse(req.body)

    const data = await decideLoan({
      loanId: String(req.params.loanId),
      decision: body.decision,
      notes: body.notes,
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
