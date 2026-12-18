import { Types } from 'mongoose'
import { Account } from '../models/Account.js'
import { Customer } from '../models/Customer.js'
import { Loan } from '../models/Loan.js'
import { Transaction } from '../models/Transaction.js'
import { AppError } from '../utils/AppError.js'
import { toPaise, toRupees } from '../utils/money.js'
import { writeAudit } from './auditService.js'
import { getPlatformSettings } from './settingsService.js'

const RATE_BY_CATEGORY: Record<string, number> = {
  'Personal Loan': 12.5,
  'Home Loan': 8.4,
  'Education Loan': 9.2,
  'Vehicle Loan': 10.1,
}

const PAYABLE_STATUSES = new Set(['Approved', 'Disbursed', 'Active'])

function addMonths(date: Date, months: number) {
  const next = new Date(date)
  next.setMonth(next.getMonth() + months)
  return next
}

function estimatedEmiPaise(amountPaise: number) {
  return Math.round(amountPaise / 36)
}

function serializeLoan(loan: {
  _id: Types.ObjectId
  customerId: Types.ObjectId
  bankId: Types.ObjectId
  branchId: Types.ObjectId
  applicantName: string
  category: string
  amountPaise: number
  interestRate: number
  status: string
  outstandingPaise?: number | null
  emiPaise?: number | null
  scheduleStartedAt?: Date | null
  nextEmiDueAt?: Date | null
  emisPaid?: number | null
  notes?: string | null
  createdAt?: Date
  decidedAt?: Date | null
}) {
  const scheduleActive = Boolean(loan.scheduleStartedAt) && PAYABLE_STATUSES.has(loan.status)
  const emiPaise =
    loan.emiPaise && loan.emiPaise > 0
      ? loan.emiPaise
      : estimatedEmiPaise(loan.amountPaise)

  return {
    id: loan._id.toString(),
    customerId: loan.customerId.toString(),
    bankId: loan.bankId.toString(),
    branchId: loan.branchId.toString(),
    applicant: loan.applicantName,
    category: loan.category,
    amount: toRupees(loan.amountPaise),
    interestRate: loan.interestRate,
    status: loan.status,
    outstanding: toRupees(loan.outstandingPaise ?? 0),
    emi: toRupees(scheduleActive || loan.status === 'Closed' ? loan.emiPaise ?? 0 : emiPaise),
    estimatedEmi: toRupees(emiPaise),
    scheduleActive,
    nextEmiDue: loan.nextEmiDueAt?.toISOString().slice(0, 10) ?? null,
    emisPaid: loan.emisPaid ?? 0,
    notes: loan.notes ?? '',
    appliedOn: loan.createdAt?.toISOString().slice(0, 10) ?? '',
    decidedAt: loan.decidedAt?.toISOString(),
  }
}

function startEmiSchedule(loan: {
  amountPaise: number
  emiPaise?: number | null
  outstandingPaise?: number | null
  scheduleStartedAt?: Date | null
  nextEmiDueAt?: Date | null
  emisPaid?: number | null
}) {
  const now = new Date()
  loan.outstandingPaise = loan.amountPaise
  loan.emiPaise = loan.emiPaise && loan.emiPaise > 0 ? loan.emiPaise : estimatedEmiPaise(loan.amountPaise)
  loan.scheduleStartedAt = loan.scheduleStartedAt ?? now
  loan.nextEmiDueAt = loan.nextEmiDueAt ?? addMonths(now, 1)
  loan.emisPaid = loan.emisPaid ?? 0
}

export async function applyLoan(input: {
  customerId: string
  category: string
  amountRupees: number
  actorUserId: string
  actorEmail: string
  ip?: string
}) {
  if (!input.amountRupees || input.amountRupees <= 0) {
    throw new AppError('Enter a valid loan amount.', 400, 'VALIDATION')
  }
  if (!RATE_BY_CATEGORY[input.category]) {
    throw new AppError('Unsupported loan category.', 400, 'VALIDATION')
  }

  const customer = await Customer.findById(input.customerId)
  if (!customer) throw new AppError('Customer not found.', 404, 'NOT_FOUND')
  if (customer.kycStatus !== 'Approved') {
    throw new AppError('KYC must be approved before applying for a loan.', 400, 'KYC_REQUIRED')
  }

  const amountPaise = toPaise(input.amountRupees)
  const interestRate = RATE_BY_CATEGORY[input.category]!

  const loan = await Loan.create({
    customerId: customer._id,
    bankId: customer.bankId,
    branchId: customer.branchId,
    applicantName: customer.fullName,
    category: input.category,
    amountPaise,
    interestRate,
    status: 'Submitted',
    // EMI is only scheduled after manager/admin approval.
    outstandingPaise: 0,
    emiPaise: estimatedEmiPaise(amountPaise),
    emisPaid: 0,
  })

  await writeAudit({
    actorUserId: input.actorUserId,
    actorEmail: input.actorEmail,
    action: `Loan submitted ${loan._id} ${input.category} ₹${input.amountRupees}`,
    bankId: customer.bankId,
    ip: input.ip,
  })

  return serializeLoan(loan)
}

export async function listLoansForAuth(auth: {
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

  const rows = await Loan.find(filter).sort({ createdAt: -1 }).limit(100)
  // Backfill EMI schedule for loans approved before schedule fields existed.
  for (const loan of rows) {
    if (PAYABLE_STATUSES.has(loan.status) && (!loan.scheduleStartedAt || !loan.nextEmiDueAt)) {
      startEmiSchedule(loan)
      await loan.save()
    }
  }
  return rows.map(serializeLoan)
}

export async function decideLoan(input: {
  loanId: string
  decision: 'Approved' | 'Rejected' | 'Escalated' | 'Under Review'
  notes?: string
  managerBankId: string
  managerBranchId: string
  actorUserId: string
  actorEmail: string
  ip?: string
}) {
  const loan = await Loan.findById(input.loanId)
  if (!loan) throw new AppError('Loan not found.', 404, 'NOT_FOUND')
  if (
    loan.bankId.toString() !== input.managerBankId ||
    loan.branchId.toString() !== input.managerBranchId
  ) {
    throw new AppError('Loan is outside your branch.', 403, 'BRANCH_SCOPE')
  }

  if (!['Submitted', 'Under Review', 'Pending Documents', 'Escalated'].includes(loan.status)) {
    throw new AppError('Loan is not awaiting a decision.', 400, 'STATUS')
  }

  if (input.decision === 'Approved') {
    const settings = await getPlatformSettings()
    if (loan.amountPaise > settings.loanApprovalLimitPaise) {
      throw new AppError(
        'Amount exceeds branch loan approval limit. Escalate to admin instead.',
        400,
        'LOAN_LIMIT',
      )
    }
    startEmiSchedule(loan)
  }

  loan.status = input.decision
  loan.notes = input.notes?.trim() || loan.notes
  loan.decidedBy = new Types.ObjectId(input.actorUserId)
  loan.decidedAt = new Date()
  await loan.save()

  await writeAudit({
    actorUserId: input.actorUserId,
    actorEmail: input.actorEmail,
    action: `Loan ${loan._id} → ${input.decision}${input.notes ? `: ${input.notes}` : ''}${
      input.decision === 'Approved' ? ' · EMI schedule started' : ''
    }`,
    bankId: loan.bankId,
    ip: input.ip,
  })

  return serializeLoan(loan)
}

/** Ensure already-approved loans (from older seeds) have an EMI schedule. */
export async function ensureLoanSchedule(loanId: string) {
  const loan = await Loan.findById(loanId)
  if (!loan) throw new AppError('Loan not found.', 404, 'NOT_FOUND')
  if (!PAYABLE_STATUSES.has(loan.status)) {
    throw new AppError('EMI is scheduled only after the loan is approved.', 400, 'STATUS')
  }
  if (!loan.scheduleStartedAt || !loan.nextEmiDueAt || !loan.emiPaise) {
    startEmiSchedule(loan)
    await loan.save()
  }
  return loan
}

export async function payLoanEmi(input: {
  loanId: string
  fromAccountId: string
  customerId: string
  actorUserId: string
  actorEmail: string
  ip?: string
}) {
  const loan = await ensureLoanSchedule(input.loanId)
  if (loan.customerId.toString() !== input.customerId) {
    throw new AppError('Loan not found.', 404, 'NOT_FOUND')
  }
  if (!PAYABLE_STATUSES.has(loan.status)) {
    throw new AppError('EMI can only be paid after the loan is approved.', 400, 'STATUS')
  }

  const emiPaise = loan.emiPaise || estimatedEmiPaise(loan.amountPaise)
  if (emiPaise <= 0) {
    throw new AppError('No EMI is scheduled for this loan.', 400, 'VALIDATION')
  }

  const outstanding = loan.outstandingPaise ?? loan.amountPaise
  if (outstanding <= 0) {
    throw new AppError('This loan has no outstanding balance.', 400, 'STATUS')
  }

  const debitPaise = Math.min(emiPaise, outstanding)

  const account = await Account.findById(input.fromAccountId)
  if (!account || account.customerId.toString() !== input.customerId) {
    throw new AppError('Source account not found.', 404, 'NOT_FOUND')
  }
  if (account.status !== 'Active') {
    throw new AppError('Account is not active for EMI debit.', 400, 'ACCOUNT_STATUS')
  }
  if (account.balancePaise < debitPaise) {
    throw new AppError('Insufficient account balance for this EMI.', 400, 'INSUFFICIENT_FUNDS')
  }

  account.balancePaise -= debitPaise
  loan.outstandingPaise = Math.max(0, outstanding - debitPaise)
  loan.emisPaid = (loan.emisPaid ?? 0) + 1
  loan.emiPaise = emiPaise
  const dueBase = loan.nextEmiDueAt && loan.nextEmiDueAt > new Date() ? loan.nextEmiDueAt : new Date()
  loan.nextEmiDueAt = addMonths(dueBase, 1)
  if (!loan.scheduleStartedAt) loan.scheduleStartedAt = new Date()

  if (loan.outstandingPaise === 0) {
    loan.status = 'Closed'
  } else if (loan.status === 'Approved' || loan.status === 'Disbursed') {
    loan.status = 'Active'
  }

  await account.save()
  await loan.save()

  const txn = await Transaction.create({
    accountId: account._id,
    bankId: account.bankId,
    customerId: account.customerId,
    type: 'Debit',
    amountPaise: -debitPaise,
    balanceAfterPaise: account.balancePaise,
    description: `EMI payment · ${loan.category} · ${loan._id}`,
    status: 'Success',
  })

  await writeAudit({
    actorUserId: input.actorUserId,
    actorEmail: input.actorEmail,
    action: `EMI paid ${loan._id}: ₹${toRupees(debitPaise)} from ${account.accountNumber}`,
    bankId: loan.bankId,
    ip: input.ip,
  })

  return {
    loan: serializeLoan(loan),
    payment: {
      amount: toRupees(debitPaise),
      accountId: account._id.toString(),
      maskedNumber: account.maskedNumber,
      balanceAfter: toRupees(account.balancePaise),
      transactionId: txn._id.toString(),
      nextEmiDue: loan.nextEmiDueAt?.toISOString().slice(0, 10) ?? null,
      outstanding: toRupees(loan.outstandingPaise ?? 0),
    },
  }
}
