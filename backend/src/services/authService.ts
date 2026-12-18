import { Bank } from '../models/Bank.js'
import { Branch } from '../models/Branch.js'
import { Customer } from '../models/Customer.js'
import { KycRequest } from '../models/KycRequest.js'
import { Settings } from '../models/Settings.js'
import { User } from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { hashPassword, verifyPassword } from '../utils/password.js'
import { signAccessToken } from '../utils/tokens.js'
import { writeAudit } from './auditService.js'

async function publicUser(user: {
  _id: { toString(): string }
  name: string
  email: string
  role: 'admin' | 'manager' | 'customer'
  status: string
  bankId?: { toString(): string } | null
  branchId?: { toString(): string } | null
  customerId?: { toString(): string } | null
  phone?: string | null
  avatarUrl?: string | null
}) {
  const bank = user.bankId ? await Bank.findById(user.bankId).select('name code') : null
  const branch = user.branchId
    ? await Branch.findById(user.branchId).select('name code')
    : null

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    bankId: user.bankId?.toString(),
    branchId: user.branchId?.toString(),
    customerId: user.customerId?.toString(),
    phone: user.phone ?? '',
    avatarUrl: user.avatarUrl ?? undefined,
    bankName: bank?.name,
    bankCode: bank?.code,
    branchName: branch?.name,
    branchCode: branch?.code,
  }
}

export async function registerCustomer(input: {
  name: string
  email: string
  password: string
  phone?: string
  bankId: string
  branchId?: string
  ip?: string
}) {
  const settings = await Settings.findOne({ key: 'platform' })
  if (settings && settings.allowPublicRegistration === false) {
    throw new AppError('Public registration is disabled.', 403, 'REGISTRATION_DISABLED')
  }

  const email = input.email.trim().toLowerCase()
  const existing = await User.findOne({ email })
  if (existing) {
    throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS')
  }

  const bank = await Bank.findById(input.bankId)
  if (!bank || bank.status !== 'Active') {
    throw new AppError('Selected bank is not available.', 400, 'BANK_INVALID')
  }

  let branch = input.branchId
    ? await Branch.findOne({ _id: input.branchId, bankId: bank._id, status: 'Active' })
    : await Branch.findOne({ bankId: bank._id, status: 'Active' })
  if (!branch) {
    throw new AppError('No active branch available for this bank.', 400, 'BRANCH_INVALID')
  }

  const passwordHash = await hashPassword(input.password)
  const user = await User.create({
    name: input.name.trim(),
    email,
    passwordHash,
    role: 'customer',
    status: 'Pending',
    bankId: bank._id,
    branchId: branch._id,
    phone: input.phone?.trim() ?? '',
  })

  const customer = await Customer.create({
    userId: user._id,
    bankId: bank._id,
    branchId: branch._id,
    fullName: user.name,
    email: user.email,
    phone: user.phone,
    kycStatus: 'Pending',
  })

  user.customerId = customer._id
  await user.save()

  await KycRequest.create({
    customerId: customer._id,
    bankId: bank._id,
    branchId: branch._id,
    documentType: 'Aadhaar/PAN',
    status: 'Pending',
  })

  await writeAudit({
    actorUserId: user._id,
    actorEmail: user.email,
    action: `Customer registered ${user.email} under ${bank.name}`,
    bankId: bank._id,
    ip: input.ip,
  })

  const token = signAccessToken({
    sub: user._id.toString(),
    role: 'customer',
    email: user.email,
    bankId: bank._id.toString(),
    branchId: branch._id.toString(),
    customerId: customer._id.toString(),
  })

  return { token, user: await publicUser(user) }
}

export async function loginUser(input: { email: string; password: string; ip?: string }) {
  const email = input.email.trim().toLowerCase()
  const user = await User.findOne({ email }).select('+passwordHash')
  if (!user) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS')
  }

  const ok = await verifyPassword(input.password, user.passwordHash)
  if (!ok) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS')
  }

  if (user.status === 'Suspended' || user.status === 'Inactive') {
    throw new AppError('Account is not active.', 403, 'ACCOUNT_INACTIVE')
  }

  await writeAudit({
    actorUserId: user._id,
    actorEmail: user.email,
    action: `Login ${user.role}`,
    bankId: user.bankId ?? undefined,
    ip: input.ip,
  })

  const token = signAccessToken({
    sub: user._id.toString(),
    role: user.role,
    email: user.email,
    bankId: user.bankId?.toString(),
    branchId: user.branchId?.toString(),
    customerId: user.customerId?.toString(),
  })

  return { token, user: await publicUser(user) }
}

export async function getMe(userId: string) {
  const user = await User.findById(userId)
  if (!user) throw new AppError('User not found.', 404, 'NOT_FOUND')
  return publicUser(user)
}
