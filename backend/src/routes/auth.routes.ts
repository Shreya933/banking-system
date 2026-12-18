import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, type AuthedRequest } from '../middleware/auth.js'
import { getMe, loginUser, registerCustomer } from '../services/authService.js'
import { Bank } from '../models/Bank.js'
import { Branch } from '../models/Branch.js'

export const authRouter = Router()

authRouter.get('/banks', async (_req, res, next) => {
  try {
    const banks = await Bank.find({ status: 'Active' }).select('name code contactEmail')
    res.json({
      success: true,
      data: banks.map((b) => ({
        id: b._id.toString(),
        name: b.name,
        code: b.code,
        contactEmail: b.contactEmail,
      })),
    })
  } catch (err) {
    next(err)
  }
})

authRouter.get('/banks/:bankId/branches', async (req, res, next) => {
  try {
    const branches = await Branch.find({ bankId: req.params.bankId, status: 'Active' })
    res.json({
      success: true,
      data: branches.map((b) => ({
        id: b._id.toString(),
        name: b.name,
        code: b.code,
        city: b.city,
        bankId: b.bankId.toString(),
      })),
    })
  } catch (err) {
    next(err)
  }
})

authRouter.post('/register', async (req, res, next) => {
  try {
    const body = z
      .object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(8),
        phone: z.string().optional(),
        bankId: z.string().min(1),
        branchId: z.string().optional(),
      })
      .parse(req.body)

    const result = await registerCustomer({ ...body, ip: req.ip })
    res.status(201).json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
})

authRouter.post('/login', async (req, res, next) => {
  try {
    const body = z
      .object({
        email: z.string().email(),
        password: z.string().min(1),
      })
      .parse(req.body)

    const result = await loginUser({ ...body, ip: req.ip })
    res.json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
})

authRouter.get('/me', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const user = await getMe(req.auth!.sub)
    res.json({ success: true, data: user })
  } catch (err) {
    next(err)
  }
})
