import type { Types } from 'mongoose'
import { Account } from '../models/Account.js'
import { Bank } from '../models/Bank.js'
import { Customer } from '../models/Customer.js'
import { Transaction } from '../models/Transaction.js'
import { AppError } from '../utils/AppError.js'
import { generateAccountNumber, maskAccountNumber, toRupees } from '../utils/money.js'
import { writeAudit } from './auditService.js'

async function serializeAccount(account: {
  _id: Types.ObjectId
  accountNumber: string
  maskedNumber: string
  customerId: Types.ObjectId
  bankId: Types.ObjectId
  branchId: Types.ObjectId
  type: string
  currency: string
  balancePaise: number
  status: string
  createdAt?: Date
}) {
  const bank = await Bank.findById(account.bankId).select('name code')
  return {
    id: account._id.toString(),
    accountNumber: account.accountNumber,
    maskedNumber: account.maskedNumber,
    customerId: account.customerId.toString(),
    bankId: account.bankId.toString(),
    branchId: account.branchId.toString(),
    bankName: bank?.name ?? '',
    bankCode: bank?.code ?? '',
    type: account.type,
    currency: account.currency,
    balance: toRupees(account.balancePaise),
    status: account.status,
    openedOn: account.createdAt?.toISOString().slice(0, 10),
  }
}

export async function openSavingsAccount(input: {
  customerId: string
  openingBalancePaise?: number
  actorUserId: string
  actorEmail: string
  ip?: string
}) {
  const customer = await Customer.findById(input.customerId)
  if (!customer) throw new AppError('Customer not found.', 404, 'NOT_FOUND')
  if (customer.kycStatus !== 'Approved') {
    throw new AppError('KYC must be approved before opening an account.', 400, 'KYC_REQUIRED')
  }

  const bank = await Bank.findById(customer.bankId)
  if (!bank) throw new AppError('Bank not found.', 404, 'NOT_FOUND')

  const opening = Math.max(0, input.openingBalancePaise ?? 0)
  const products: Array<{ type: 'Savings' | 'Current' | 'Salary'; balancePaise: number }> = [
    { type: 'Savings', balancePaise: opening },
    { type: 'Current', balancePaise: Math.round(opening * 0.45) },
    { type: 'Salary', balancePaise: Math.round(opening * 0.3) },
  ]

  const created = []
  for (const product of products) {
    const existing = await Account.findOne({
      customerId: customer._id,
      type: product.type,
      status: { $ne: 'Closed' },
    })
    if (existing) {
      created.push(existing)
      continue
    }

    const accountNumber = generateAccountNumber(bank.code)
    const account = await Account.create({
      accountNumber,
      maskedNumber: maskAccountNumber(accountNumber),
      customerId: customer._id,
      bankId: customer.bankId,
      branchId: customer.branchId,
      type: product.type,
      balancePaise: product.balancePaise,
      status: 'Active',
    })

    if (product.balancePaise > 0) {
      await Transaction.create({
        accountId: account._id,
        bankId: account.bankId,
        customerId: account.customerId,
        type: 'Opening',
        amountPaise: product.balancePaise,
        balanceAfterPaise: product.balancePaise,
        description: `${product.type} account opening balance`,
        status: 'Success',
      })
    }
    created.push(account)
  }

  if (created.length === 0) {
    throw new AppError('Customer already has open accounts.', 409, 'ACCOUNT_EXISTS')
  }

  await writeAudit({
    actorUserId: input.actorUserId,
    actorEmail: input.actorEmail,
    action: `Opened ${created.length} accounts for customer ${customer._id} at ${bank.name}`,
    bankId: customer.bankId,
    ip: input.ip,
  })

  return serializeAccount(created[0]!)
}

export async function listAccountsForAuth(auth: {
  role: string
  customerId?: string
  bankId?: string
  branchId?: string
}) {
  const filter: Record<string, unknown> = {}
  if (auth.role === 'customer') {
    if (!auth.customerId) throw new AppError('Customer scope missing.', 403, 'FORBIDDEN')
    filter.customerId = auth.customerId
  } else if (auth.role === 'manager') {
    if (!auth.bankId || !auth.branchId) {
      throw new AppError('Branch scope missing.', 403, 'FORBIDDEN')
    }
    filter.bankId = auth.bankId
    filter.branchId = auth.branchId
  }

  const accounts = await Account.find(filter).sort({ type: 1, createdAt: 1 })
  return Promise.all(accounts.map((account) => serializeAccount(account)))
}

/** Active accounts across banks for transfer beneficiary picker (excludes caller's own). */
export async function listTransferDirectory(auth: {
  role: string
  customerId?: string
}) {
  if (auth.role !== 'customer' || !auth.customerId) {
    throw new AppError('Only customers can browse transfer destinations.', 403, 'FORBIDDEN')
  }

  const accounts = await Account.find({
    status: 'Active',
    customerId: { $ne: auth.customerId },
  }).sort({ bankId: 1, type: 1, createdAt: 1 })

  const customerIds = [...new Set(accounts.map((a) => a.customerId.toString()))]
  const bankIds = [...new Set(accounts.map((a) => a.bankId.toString()))]

  const [customers, banks] = await Promise.all([
    Customer.find({ _id: { $in: customerIds } }).select('fullName'),
    Bank.find({ _id: { $in: bankIds } }).select('name code'),
  ])

  const customerNameById = new Map(customers.map((c) => [c._id.toString(), c.fullName]))
  const bankById = new Map(banks.map((b) => [b._id.toString(), b]))

  return accounts.map((account) => {
    const bank = bankById.get(account.bankId.toString())
    return {
      accountNumber: account.accountNumber,
      type: account.type,
      customerName: customerNameById.get(account.customerId.toString()) ?? 'Customer',
      bankName: bank?.name ?? '',
      bankCode: bank?.code ?? '',
    }
  })
}

export async function listTransactionsForAccount(
  accountId: string,
  auth: { role: string; customerId?: string; bankId?: string; branchId?: string },
) {
  const account = await Account.findById(accountId)
  if (!account) throw new AppError('Account not found.', 404, 'NOT_FOUND')

  if (auth.role === 'customer' && account.customerId.toString() !== auth.customerId) {
    throw new AppError('Not allowed to view this account.', 403, 'FORBIDDEN')
  }
  if (auth.role === 'manager') {
    if (
      account.bankId.toString() !== auth.bankId ||
      account.branchId.toString() !== auth.branchId
    ) {
      throw new AppError('Account outside your branch.', 403, 'FORBIDDEN')
    }
  }

  const rows = await Transaction.find({ accountId: account._id }).sort({ createdAt: -1 }).limit(100)
  return rows.map((t) => ({
    id: t._id.toString(),
    accountId: t.accountId.toString(),
    type: t.type,
    amount: toRupees(t.amountPaise),
    balanceAfter: toRupees(t.balanceAfterPaise),
    description: t.description,
    status: t.status,
    createdAt: t.createdAt,
  }))
}
