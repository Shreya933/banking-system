import { Account } from '../models/Account.js'
import { Customer } from '../models/Customer.js'
import { KycRequest } from '../models/KycRequest.js'
import { Loan } from '../models/Loan.js'
import { Transfer } from '../models/Transfer.js'
import { User } from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { toRupees } from '../utils/money.js'
import { getPlatformSettings } from './settingsService.js'

export type ManagerApprovalKind = 'kyc' | 'card' | 'loan' | 'transfer' | 'complaint'

export interface ManagerApprovalItem {
  id: string
  kind: ManagerApprovalKind
  title: string
  customer: string
  customerId?: string
  amount?: number
  status: string
  submittedOn: string
  detail: string
  priority: 'High' | 'Medium' | 'Low'
}

export async function getManagerApprovalQueue(auth: {
  role: string
  bankId?: string
  branchId?: string
}) {
  if (auth.role !== 'manager' || !auth.bankId || !auth.branchId) {
    throw new AppError('Branch manager scope required.', 403, 'FORBIDDEN')
  }

  const settings = await getPlatformSettings()
  const items: ManagerApprovalItem[] = []

  const [kycRows, loanRows, branchAccounts] = await Promise.all([
    KycRequest.find({
      bankId: auth.bankId,
      branchId: auth.branchId,
      status: { $in: ['Pending', 'Under Review'] },
    }).sort({ createdAt: -1 }),
    Loan.find({
      bankId: auth.bankId,
      branchId: auth.branchId,
      status: { $in: ['Submitted', 'Under Review', 'Pending Documents'] },
    }).sort({ createdAt: -1 }),
    Account.find({ bankId: auth.bankId, branchId: auth.branchId }).select('_id'),
  ])

  const accountIds = branchAccounts.map((a) => a._id)
  const transferRows =
    accountIds.length === 0
      ? []
      : await Transfer.find({
          status: { $in: ['PendingApproval', 'OnHold'] },
          fromAccountId: { $in: accountIds },
        }).sort({ createdAt: -1 })

  const customerIds = [
    ...new Set([
      ...kycRows.map((k) => k.customerId.toString()),
      ...loanRows.map((l) => l.customerId.toString()),
      ...transferRows.map((t) => t.customerId.toString()),
    ]),
  ]
  const customers = await Customer.find({ _id: { $in: customerIds } }).select('fullName')
  const nameById = new Map(customers.map((c) => [c._id.toString(), c.fullName]))

  for (const k of kycRows) {
    items.push({
      id: k._id.toString(),
      kind: 'kyc',
      title: 'KYC verification',
      customer: nameById.get(k.customerId.toString()) ?? 'Customer',
      customerId: k.customerId.toString(),
      status: k.status,
      submittedOn: k.createdAt?.toISOString().slice(0, 10) ?? '',
      detail: k.documentType || 'Identity documents',
      priority: 'High',
    })
  }

  for (const l of loanRows) {
    const amount = toRupees(l.amountPaise)
    items.push({
      id: l._id.toString(),
      kind: 'loan',
      title: l.category,
      customer: l.applicantName || nameById.get(l.customerId.toString()) || 'Customer',
      customerId: l.customerId.toString(),
      amount,
      status: l.status,
      submittedOn: l.createdAt?.toISOString().slice(0, 10) ?? '',
      detail: `Rate ${l.interestRate}% · EMI ₹${toRupees(l.emiPaise || 0).toLocaleString('en-IN')}`,
      priority: l.amountPaise >= settings.loanApprovalLimitPaise ? 'High' : 'Medium',
    })
  }

  for (const t of transferRows) {
    items.push({
      id: t._id.toString(),
      kind: 'transfer',
      title: 'High-value transfer',
      customer: nameById.get(t.customerId.toString()) ?? 'Customer',
      customerId: t.customerId.toString(),
      amount: toRupees(t.amountPaise),
      status: t.status === 'PendingApproval' ? 'Pending Approval' : t.status,
      submittedOn: t.createdAt?.toISOString().slice(0, 10) ?? '',
      detail: t.remarks || `Transfer ${t._id.toString().slice(-6)}`,
      priority: 'High',
    })
  }

  items.sort((a, b) => {
    const rank = { High: 0, Medium: 1, Low: 2 }
    return rank[a.priority] - rank[b.priority]
  })

  const counts = {
    kyc: items.filter((i) => i.kind === 'kyc').length,
    card: 0,
    loan: items.filter((i) => i.kind === 'loan').length,
    transfer: items.filter((i) => i.kind === 'transfer').length,
    complaint: 0,
    total: items.length,
  }

  return {
    items,
    counts,
    settings: {
      loanApprovalLimit: toRupees(settings.loanApprovalLimitPaise),
      highValueTransferThreshold: toRupees(settings.highValueTransferThresholdPaise),
    },
  }
}

export async function listBranchCustomers(auth: {
  role: string
  bankId?: string
  branchId?: string
}) {
  if (auth.role !== 'manager' || !auth.bankId || !auth.branchId) {
    throw new AppError('Branch manager scope required.', 403, 'FORBIDDEN')
  }

  const customers = await Customer.find({
    bankId: auth.bankId,
    branchId: auth.branchId,
  }).sort({ fullName: 1 })

  const userIds = customers.map((c) => c.userId)
  const users = await User.find({ _id: { $in: userIds } }).select('status')
  const statusByUserId = new Map(users.map((u) => [u._id.toString(), u.status]))

  return customers.map((c) => ({
    id: c._id.toString(),
    name: c.fullName,
    email: c.email,
    phone: c.phone ?? '',
    kycStatus: c.kycStatus,
    status: statusByUserId.get(c.userId.toString()) ?? 'Pending',
  }))
}
