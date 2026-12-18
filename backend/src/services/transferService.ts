import crypto from 'node:crypto'
import mongoose from 'mongoose'
import { Account } from '../models/Account.js'
import { Transaction } from '../models/Transaction.js'
import { Transfer } from '../models/Transfer.js'
import { AppError } from '../utils/AppError.js'
import { toPaise, toRupees } from '../utils/money.js'
import { hashPassword, verifyPassword } from '../utils/password.js'
import { writeAudit } from './auditService.js'
import { getPlatformSettings } from './settingsService.js'

function serializeTransfer(t: {
  _id: { toString(): string }
  fromAccountId: { toString(): string }
  toAccountId: { toString(): string }
  amountPaise: number
  status: string
  requiresApproval: boolean
  remarks?: string | null
  createdAt?: Date | null
  completedAt?: Date | null
}) {
  return {
    id: t._id.toString(),
    fromAccountId: t.fromAccountId.toString(),
    toAccountId: t.toAccountId.toString(),
    amount: toRupees(t.amountPaise),
    status: t.status,
    requiresApproval: t.requiresApproval,
    remarks: t.remarks ?? '',
    createdAt: t.createdAt ?? undefined,
    completedAt: t.completedAt ?? undefined,
  }
}

async function assertDailyLimit(customerId: string, amountPaise: number, dailyLimitPaise: number) {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const used = await Transfer.aggregate([
    {
      $match: {
        customerId: new mongoose.Types.ObjectId(customerId),
        status: { $in: ['Success', 'PendingApproval', 'PendingOTP'] },
        createdAt: { $gte: start },
      },
    },
    { $group: { _id: null, total: { $sum: '$amountPaise' } } },
  ])
  const total = used[0]?.total ?? 0
  if (total + amountPaise > dailyLimitPaise) {
    throw new AppError('Daily transfer limit exceeded.', 400, 'DAILY_LIMIT')
  }
}

/**
 * Start a customer transfer: validates limits, creates transfer + OTP.
 * High-value transfers go to PendingApproval after OTP confirm.
 */
export async function initiateTransfer(input: {
  customerId: string
  fromAccountId: string
  toAccountNumber: string
  amountRupees: number
  remarks?: string
  idempotencyKey: string
  actorUserId: string
  actorEmail: string
  ip?: string
}) {
  const existing = await Transfer.findOne({ idempotencyKey: input.idempotencyKey })
  if (existing) return { transfer: serializeTransfer(existing), otpDemo: undefined as string | undefined }

  const amountPaise = toPaise(input.amountRupees)
  if (amountPaise <= 0) throw new AppError('Amount must be positive.', 400, 'INVALID_AMOUNT')

  const settings = await getPlatformSettings()
  if (amountPaise > settings.maxTransferLimitPaise) {
    throw new AppError('Amount exceeds per-transfer limit.', 400, 'TRANSFER_LIMIT')
  }
  await assertDailyLimit(input.customerId, amountPaise, settings.dailyTransferLimitPaise)

  const from = await Account.findById(input.fromAccountId)
  if (!from || from.customerId.toString() !== input.customerId) {
    throw new AppError('Source account not found.', 404, 'NOT_FOUND')
  }
  if (from.status !== 'Active') throw new AppError('Source account is not active.', 400, 'ACCOUNT_INACTIVE')
  if (from.balancePaise < amountPaise) {
    throw new AppError('Insufficient balance.', 400, 'INSUFFICIENT_FUNDS')
  }

  const to = await Account.findOne({
    $or: [{ accountNumber: input.toAccountNumber }, { maskedNumber: input.toAccountNumber }],
    status: 'Active',
  })
  if (!to) throw new AppError('Destination account not found.', 404, 'DEST_NOT_FOUND')
  if (to._id.equals(from._id)) {
    throw new AppError('Cannot transfer to the same account.', 400, 'SAME_ACCOUNT')
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000))
  const otpHash = await hashPassword(otp)
  const requiresApproval = amountPaise >= settings.highValueTransferThresholdPaise

  const transfer = await Transfer.create({
    fromAccountId: from._id,
    toAccountId: to._id,
    fromBankId: from.bankId,
    toBankId: to.bankId,
    customerId: from.customerId,
    amountPaise,
    remarks: input.remarks?.trim() ?? '',
    idempotencyKey: input.idempotencyKey,
    status: 'PendingOTP',
    requiresApproval,
    otpHash,
    otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
  })

  await writeAudit({
    actorUserId: input.actorUserId,
    actorEmail: input.actorEmail,
    action: `Transfer initiated ${transfer._id} amount=${toRupees(amountPaise)}`,
    bankId: from.bankId,
    ip: input.ip,
  })

  // Demo/dev: return OTP in response. Production would SMS/email only.
  return { transfer: serializeTransfer(transfer), otpDemo: otp }
}

export async function confirmTransferOtp(input: {
  customerId: string
  transferId: string
  otp: string
  actorUserId: string
  actorEmail: string
  ip?: string
}) {
  const transfer = await Transfer.findById(input.transferId).select('+otpHash')
  if (!transfer || transfer.customerId.toString() !== input.customerId) {
    throw new AppError('Transfer not found.', 404, 'NOT_FOUND')
  }
  if (transfer.status !== 'PendingOTP') {
    throw new AppError('Transfer is not awaiting OTP.', 400, 'STATUS')
  }
  if (!transfer.otpHash || !transfer.otpExpiresAt || transfer.otpExpiresAt.getTime() < Date.now()) {
    throw new AppError('OTP expired. Start a new transfer.', 400, 'OTP_EXPIRED')
  }
  const ok = await verifyPassword(input.otp, transfer.otpHash)
  if (!ok) throw new AppError('Invalid OTP.', 400, 'OTP_INVALID')

  transfer.otpHash = undefined
  transfer.otpExpiresAt = undefined
  await transfer.save()

  if (transfer.requiresApproval) {
    transfer.status = 'PendingApproval'
    await transfer.save()
    await writeAudit({
      actorUserId: input.actorUserId,
      actorEmail: input.actorEmail,
      action: `Transfer ${transfer._id} held for manager approval`,
      severity: 'Warning',
      bankId: transfer.fromBankId,
      ip: input.ip,
    })
    return serializeTransfer(transfer)
  }

  await postTransferLedger(transfer._id.toString())
  const fresh = await Transfer.findById(transfer._id)
  return serializeTransfer(fresh!)
}

/** Manager approves a high-value hold (branch-scoped). */
export async function decideTransfer(input: {
  transferId: string
  decision: 'Approve' | 'Reject' | 'Hold'
  managerBankId: string
  managerBranchId: string
  actorUserId: string
  actorEmail: string
  ip?: string
}) {
  const transfer = await Transfer.findById(input.transferId)
  if (!transfer) throw new AppError('Transfer not found.', 404, 'NOT_FOUND')
  if (transfer.status !== 'PendingApproval' && transfer.status !== 'OnHold') {
    throw new AppError('Transfer is not awaiting approval.', 400, 'STATUS')
  }

  const from = await Account.findById(transfer.fromAccountId)
  if (!from) throw new AppError('Source account missing.', 404, 'NOT_FOUND')
  if (
    from.bankId.toString() !== input.managerBankId ||
    from.branchId.toString() !== input.managerBranchId
  ) {
    throw new AppError('Transfer is outside your branch.', 403, 'BRANCH_SCOPE')
  }

  if (input.decision === 'Reject') {
    transfer.status = 'Rejected'
    await transfer.save()
    await writeAudit({
      actorUserId: input.actorUserId,
      actorEmail: input.actorEmail,
      action: `Transfer ${transfer._id} rejected by manager`,
      severity: 'Warning',
      bankId: transfer.fromBankId,
      ip: input.ip,
    })
    return serializeTransfer(transfer)
  }

  if (input.decision === 'Hold') {
    transfer.status = 'OnHold'
    await transfer.save()
    await writeAudit({
      actorUserId: input.actorUserId,
      actorEmail: input.actorEmail,
      action: `Transfer ${transfer._id} held by manager`,
      severity: 'Warning',
      bankId: transfer.fromBankId,
      ip: input.ip,
    })
    return serializeTransfer(transfer)
  }

  await postTransferLedger(transfer._id.toString())
  const fresh = await Transfer.findById(transfer._id)
  await writeAudit({
    actorUserId: input.actorUserId,
    actorEmail: input.actorEmail,
    action: `Transfer ${transfer._id} approved by manager`,
    bankId: transfer.fromBankId,
    ip: input.ip,
  })
  return serializeTransfer(fresh!)
}

/**
 * Atomic ledger post: debit source, credit destination, write both txn rows.
 * Requires MongoDB replica set (Atlas provides this by default).
 */
export async function postTransferLedger(transferId: string) {
  const session = await mongoose.startSession()
  session.startTransaction()
  try {
    const transfer = await Transfer.findById(transferId).session(session)
    if (!transfer) throw new AppError('Transfer not found.', 404, 'NOT_FOUND')
    if (transfer.status === 'Success') {
      await session.abortTransaction()
      return
    }
    if (!['PendingOTP', 'PendingApproval', 'OnHold'].includes(transfer.status)) {
      throw new AppError('Transfer cannot be posted in current status.', 400, 'STATUS')
    }

    const from = await Account.findById(transfer.fromAccountId).session(session)
    const to = await Account.findById(transfer.toAccountId).session(session)
    if (!from || !to) throw new AppError('Accounts missing for transfer.', 404, 'NOT_FOUND')
    if (from.status !== 'Active' || to.status !== 'Active') {
      throw new AppError('One of the accounts is not active.', 400, 'ACCOUNT_INACTIVE')
    }
    if (from.balancePaise < transfer.amountPaise) {
      throw new AppError('Insufficient balance.', 400, 'INSUFFICIENT_FUNDS')
    }

    from.balancePaise -= transfer.amountPaise
    to.balancePaise += transfer.amountPaise
    await from.save({ session })
    await to.save({ session })

    await Transaction.create(
      [
        {
          accountId: from._id,
          bankId: from.bankId,
          customerId: from.customerId,
          transferId: transfer._id,
          type: 'TransferOut',
          amountPaise: -transfer.amountPaise,
          balanceAfterPaise: from.balancePaise,
          counterpartyAccountId: to._id,
          description: transfer.remarks || `Transfer to ${to.maskedNumber}`,
          status: 'Success',
        },
        {
          accountId: to._id,
          bankId: to.bankId,
          customerId: to.customerId,
          transferId: transfer._id,
          type: 'TransferIn',
          amountPaise: transfer.amountPaise,
          balanceAfterPaise: to.balancePaise,
          counterpartyAccountId: from._id,
          description: transfer.remarks || `Transfer from ${from.maskedNumber}`,
          status: 'Success',
        },
      ],
      { session, ordered: true },
    )

    transfer.status = 'Success'
    transfer.requiresApproval = false
    transfer.completedAt = new Date()
    await transfer.save({ session })

    await session.commitTransaction()
  } catch (err) {
    await session.abortTransaction()
    if (
      err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as { code?: number }).code === 20
    ) {
      throw new AppError(
        'MongoDB replica set required for transfers. Use Atlas or initiate a local replica set.',
        503,
        'TXN_UNSUPPORTED',
      )
    }
    throw err
  } finally {
    session.endSession()
  }
}

export async function listTransfersForAuth(auth: {
  role: string
  customerId?: string
  bankId?: string
  branchId?: string
}) {
  if (auth.role === 'customer') {
    const rows = await Transfer.find({ customerId: auth.customerId }).sort({ createdAt: -1 }).limit(50)
    return rows.map(serializeTransfer)
  }
  if (auth.role === 'manager') {
    const branchAccounts = await Account.find({
      bankId: auth.bankId,
      branchId: auth.branchId,
    }).select('_id')
    const ids = branchAccounts.map((a) => a._id)
    const rows = await Transfer.find({
      $or: [{ fromAccountId: { $in: ids } }, { toAccountId: { $in: ids } }],
    })
      .sort({ createdAt: -1 })
      .limit(100)
    return rows.map(serializeTransfer)
  }
  const rows = await Transfer.find().sort({ createdAt: -1 }).limit(100)
  return rows.map(serializeTransfer)
}

/** Dev helper: deterministic OTP optional override unused */
export function peekDemoOtpSeed() {
  return crypto.randomBytes(3).toString('hex')
}
