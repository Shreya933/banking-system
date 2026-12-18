import { Account } from '../models/Account.js'
import { AuditLog } from '../models/AuditLog.js'
import { Bank } from '../models/Bank.js'
import { Branch } from '../models/Branch.js'
import { Customer } from '../models/Customer.js'
import { KycRequest } from '../models/KycRequest.js'
import { Loan } from '../models/Loan.js'
import { Transaction } from '../models/Transaction.js'
import { Transfer } from '../models/Transfer.js'
import { AppError } from '../utils/AppError.js'
import { toRupees } from '../utils/money.js'

function monthStart() {
  const d = new Date()
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

function dayStart() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export async function getDashboardForAuth(auth: {
  role: string
  customerId?: string
  bankId?: string
  branchId?: string
}) {
  if (auth.role === 'manager') {
    return getManagerDashboard(auth.bankId, auth.branchId)
  }
  if (auth.role === 'customer') {
    return getCustomerDashboard(auth.customerId)
  }
  throw new AppError('Dashboard not available for this role.', 403, 'FORBIDDEN')
}

async function getManagerDashboard(bankId?: string, branchId?: string) {
  if (!bankId || !branchId) {
    throw new AppError('Branch scope missing.', 403, 'FORBIDDEN')
  }

  const [bank, branch, customers, accounts, pendingKyc, pendingLoans, approvedLoans] =
    await Promise.all([
      Bank.findById(bankId).select('name code'),
      Branch.findById(branchId).select('name code city'),
      Customer.find({ bankId, branchId }),
      Account.find({ bankId, branchId, status: 'Active' }),
      KycRequest.countDocuments({
        bankId,
        branchId,
        status: { $in: ['Pending', 'Under Review'] },
      }),
      Loan.countDocuments({
        bankId,
        branchId,
        status: { $in: ['Submitted', 'Under Review', 'Pending Documents'] },
      }),
      Loan.countDocuments({
        bankId,
        branchId,
        status: { $in: ['Approved', 'Disbursed', 'Active'] },
      }),
    ])

  const accountIds = accounts.map((a) => a._id)
  const from = monthStart()
  const today = dayStart()

  const [monthTxns, todayTxns, pendingTransfers, recentTxns, recentAudit] = await Promise.all([
    accountIds.length
      ? Transaction.find({
          accountId: { $in: accountIds },
          status: 'Success',
          createdAt: { $gte: from },
        })
      : Promise.resolve([]),
    accountIds.length
      ? Transaction.find({
          accountId: { $in: accountIds },
          status: 'Success',
          createdAt: { $gte: today },
        })
      : Promise.resolve([]),
    accountIds.length
      ? Transfer.countDocuments({
          fromAccountId: { $in: accountIds },
          status: { $in: ['PendingApproval', 'OnHold'] },
        })
      : Promise.resolve(0),
    accountIds.length
      ? Transaction.find({ accountId: { $in: accountIds } })
          .sort({ createdAt: -1 })
          .limit(12)
      : Promise.resolve([]),
    AuditLog.find({ bankId }).sort({ createdAt: -1 }).limit(12),
  ])

  const totalBalance = accounts.reduce((s, a) => s + a.balancePaise, 0)
  const depositsToday = todayTxns
    .filter((t) => t.amountPaise > 0)
    .reduce((s, t) => s + t.amountPaise, 0)
  const withdrawalsToday = todayTxns
    .filter((t) => t.amountPaise < 0)
    .reduce((s, t) => s + Math.abs(t.amountPaise), 0)

  const accountNumberById = new Map(accounts.map((a) => [a._id.toString(), a.accountNumber]))

  return {
    role: 'manager' as const,
    bankName: bank?.name ?? '',
    bankCode: bank?.code ?? '',
    branchName: branch?.name ?? '',
    branchCode: branch?.code ?? '',
    metrics: {
      activeCustomers: customers.length,
      totalBalance: toRupees(totalBalance),
      transactionCount: monthTxns.length,
      activeLoans: approvedLoans,
      pendingApprovals: pendingKyc + pendingLoans + Number(pendingTransfers),
      pendingKyc,
      pendingLoans,
      pendingTransfers: Number(pendingTransfers),
      depositsToday: toRupees(depositsToday),
      withdrawalsToday: toRupees(withdrawalsToday),
      activeAccounts: accounts.length,
    },
    recentActivity: recentTxns.map((t) => ({
      id: t._id.toString(),
      date: t.createdAt?.toISOString() ?? new Date().toISOString(),
      type: t.type,
      description: t.description,
      account: accountNumberById.get(t.accountId.toString()) ?? t.accountId.toString().slice(-6),
      amount: toRupees(t.amountPaise),
      status: t.status,
    })),
    recentAudit: recentAudit.map((a) => ({
      id: a._id.toString(),
      action: a.action,
      time: a.createdAt?.toISOString() ?? '',
      severity: a.severity,
    })),
  }
}

async function getCustomerDashboard(customerId?: string) {
  if (!customerId) throw new AppError('Customer scope missing.', 403, 'FORBIDDEN')

  const customer = await Customer.findById(customerId)
  if (!customer) throw new AppError('Customer not found.', 404, 'NOT_FOUND')

  const [bank, branch, accounts, loans, transfers, recentTxns] = await Promise.all([
    Bank.findById(customer.bankId).select('name code'),
    Branch.findById(customer.branchId).select('name code'),
    Account.find({ customerId, status: { $ne: 'Closed' } }).sort({ type: 1 }),
    Loan.find({ customerId }).sort({ createdAt: -1 }),
    Transfer.find({ customerId }).sort({ createdAt: -1 }).limit(20),
    Transaction.find({ customerId }).sort({ createdAt: -1 }).limit(12),
  ])

  const totalBalance = accounts
    .filter((a) => a.status === 'Active')
    .reduce((s, a) => s + a.balancePaise, 0)

  const pendingLoans = loans.filter((l) =>
    ['Submitted', 'Under Review', 'Pending Documents', 'Escalated'].includes(l.status),
  )
  const activeLoans = loans.filter((l) =>
    ['Approved', 'Disbursed', 'Active'].includes(l.status),
  )
  const pendingTransfers = transfers.filter((t) =>
    ['PendingApproval', 'OnHold', 'PendingOTP'].includes(t.status),
  )

  const accountNumberById = new Map(accounts.map((a) => [a._id.toString(), a.accountNumber]))

  return {
    role: 'customer' as const,
    bankName: bank?.name ?? '',
    bankCode: bank?.code ?? '',
    branchName: branch?.name ?? '',
    branchCode: branch?.code ?? '',
    kycStatus: customer.kycStatus,
    metrics: {
      totalBalance: toRupees(totalBalance),
      activeAccounts: accounts.filter((a) => a.status === 'Active').length,
      pendingLoans: pendingLoans.length,
      activeLoans: activeLoans.length,
      pendingTransfers: pendingTransfers.length,
      loanBook: toRupees(
        activeLoans.reduce((s, l) => s + (l.outstandingPaise || l.amountPaise), 0),
      ),
    },
    pendingLoans: pendingLoans.map((l) => ({
      id: l._id.toString(),
      category: l.category,
      amount: toRupees(l.amountPaise),
      status: l.status,
    })),
    pendingTransfers: pendingTransfers.map((t) => ({
      id: t._id.toString(),
      amount: toRupees(t.amountPaise),
      status: t.status === 'PendingApproval' ? 'Pending Approval' : t.status,
      remarks: t.remarks ?? '',
    })),
    recentTransactions: recentTxns.map((t) => ({
      id: t._id.toString(),
      date: t.createdAt?.toISOString() ?? new Date().toISOString(),
      type: t.type,
      description: t.description,
      account: accountNumberById.get(t.accountId.toString()) ?? '',
      amount: toRupees(t.amountPaise),
      status: t.status,
    })),
  }
}
