import { Types } from 'mongoose'
import { Customer } from '../models/Customer.js'
import { KycRequest } from '../models/KycRequest.js'
import { User } from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { toPaise } from '../utils/money.js'
import { writeAudit } from './auditService.js'
import { openSavingsAccount } from './accountService.js'

export async function listKycForManager(bankId: string, branchId: string) {
  const rows = await KycRequest.find({ bankId, branchId }).sort({ createdAt: -1 })
  const customers = await Customer.find({
    _id: { $in: rows.map((k) => k.customerId) },
  }).select('fullName')
  const nameById = new Map(customers.map((c) => [c._id.toString(), c.fullName]))

  return rows.map((k) => ({
    id: k._id.toString(),
    customerId: k.customerId.toString(),
    customerName: nameById.get(k.customerId.toString()) ?? 'Customer',
    bankId: k.bankId.toString(),
    branchId: k.branchId.toString(),
    documentType: k.documentType,
    status: k.status,
    notes: k.notes,
    createdAt: k.createdAt,
  }))
}

export async function decideKyc(input: {
  kycId: string
  decision: 'Approved' | 'Rejected' | 'Under Review' | 'Resubmission Required'
  notes?: string
  managerBankId: string
  managerBranchId: string
  actorUserId: string
  actorEmail: string
  ip?: string
  openAccountOnApprove?: boolean
  openingBalanceRupees?: number
}) {
  const kyc = await KycRequest.findById(input.kycId)
  if (!kyc) throw new AppError('KYC request not found.', 404, 'NOT_FOUND')
  if (
    kyc.bankId.toString() !== input.managerBankId ||
    kyc.branchId.toString() !== input.managerBranchId
  ) {
    throw new AppError('KYC is outside your branch.', 403, 'BRANCH_SCOPE')
  }

  kyc.status = input.decision
  kyc.notes = input.notes?.trim() ?? kyc.notes
  kyc.decidedBy = new Types.ObjectId(input.actorUserId)
  kyc.decidedAt = new Date()
  await kyc.save()

  const customer = await Customer.findById(kyc.customerId)
  if (!customer) throw new AppError('Customer not found.', 404, 'NOT_FOUND')
  customer.kycStatus = input.decision
  await customer.save()

  const user = await User.findById(customer.userId)
  if (user) {
    if (input.decision === 'Approved') user.status = 'Active'
    if (input.decision === 'Rejected') user.status = 'Pending'
    await user.save()
  }

  let account = null
  if (input.decision === 'Approved' && input.openAccountOnApprove !== false) {
    try {
      account = await openSavingsAccount({
        customerId: customer._id.toString(),
        openingBalancePaise: toPaise(input.openingBalanceRupees ?? 0),
        actorUserId: input.actorUserId,
        actorEmail: input.actorEmail,
        ip: input.ip,
      })
    } catch (err) {
      if (!(err instanceof AppError && err.code === 'ACCOUNT_EXISTS')) throw err
    }
  }

  await writeAudit({
    actorUserId: input.actorUserId,
    actorEmail: input.actorEmail,
    action: `KYC ${kyc._id} → ${input.decision}`,
    bankId: kyc.bankId,
    ip: input.ip,
  })

  return {
    kyc: {
      id: kyc._id.toString(),
      status: kyc.status,
      customerId: kyc.customerId.toString(),
    },
    account,
  }
}
