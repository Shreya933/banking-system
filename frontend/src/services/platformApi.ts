import type {
  AccountRecord,
  AuthUser,
  Bank,
  Beneficiary,
  Branch,
  CardRecord,
  ComplaintRecord,
  CounterSlip,
  CustomerProfileRecord,
  DayCashSession,
  Employee,
  FundTransferRecord,
  KycRecord,
  LoanRecord,
  NotificationRecord,
  PlatformUser,
  TransactionRecord,
  TransferOtpChallenge,
  UserRole,
} from '@/types'
import {
  getPlatformState,
  nextId,
  updatePlatformState,
  type PlatformSettings,
  type PlatformState,
} from '@/services/platformStore'
import {
  clearTransferChallenges,
  consumeTransferChallenge,
  createTransferChallenge,
} from '@/services/transferOtp'

export type ApiSuccess<T> = { success: true; message: string; data: T }
export type ApiFailure = { success: false; message: string; errorCode: string }
export type ApiResult<T> = ApiSuccess<T> | ApiFailure

function ok<T>(data: T, message = 'OK'): ApiSuccess<T> {
  return { success: true, message, data }
}

function fail(message: string, errorCode: string): ApiFailure {
  return { success: false, message, errorCode }
}

function nowStamp() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function relativeTime() {
  return 'Just now'
}

function actorLabel(user: AuthUser) {
  return user.name
}

function writeAudit(
  draft: PlatformState,
  user: AuthUser,
  action: string,
  severity: string,
  bankId?: string,
) {
  draft.auditLogs.unshift({
    id: nextId('AUD', draft.auditLogs.map((a) => a.id)),
    actor: actorLabel(user),
    action,
    ip: '127.0.0.1',
    time: nowStamp(),
    severity,
    bankId,
  })
}

function pushNotification(
  draft: PlatformState,
  partial: Omit<NotificationRecord, 'id' | 'time' | 'read'> & { read?: boolean },
) {
  draft.notifications.unshift({
    id: nextId('N', draft.notifications.map((n) => n.id)),
    time: relativeTime(),
    read: partial.read ?? false,
    ...partial,
  })
}

function assertAuthenticated(user: AuthUser | null | undefined): ApiFailure | null {
  if (!user) return fail('Authentication required.', 'AUTH_REQUIRED')
  return null
}

function assertRole(user: AuthUser, roles: UserRole[]): ApiFailure | null {
  if (!roles.includes(user.role)) {
    return fail('You do not have permission for this action.', 'FORBIDDEN')
  }
  return null
}

/** Map API auth ids (Mongo) onto local platform bank/branch ids via code, name, or manager email. */
export function resolvePlatformMembership(
  user: AuthUser | null | undefined,
  full: PlatformState = getPlatformState(),
): { bankId?: string; branchId?: string; bank?: Bank; branch?: Branch } {
  if (!user) return {}

  let bank =
    (user.bankId ? full.banks.find((b) => b.id === user.bankId) : undefined) ??
    (user.bankCode ? full.banks.find((b) => b.code === user.bankCode) : undefined) ??
    (user.bankName ? full.banks.find((b) => b.name === user.bankName) : undefined)

  let branch =
    (user.branchId ? full.branches.find((b) => b.id === user.branchId) : undefined) ??
    (user.branchCode
      ? full.branches.find((b) => b.code === user.branchCode && (!bank || b.bankId === bank.id))
      : undefined) ??
    (user.branchName
      ? full.branches.find((b) => b.name === user.branchName && (!bank || b.bankId === bank.id))
      : undefined)

  if ((!bank || !branch) && (user.role === 'manager' || user.role === 'customer')) {
    const linked = full.users.find((u) => u.email.toLowerCase() === user.email.toLowerCase())
    if (linked) {
      branch = branch ?? full.branches.find((b) => b.id === linked.branchId)
      bank = bank ?? full.banks.find((b) => b.id === linked.bankId)
    }
  }

  if (!bank && branch) {
    bank = full.banks.find((b) => b.id === branch!.bankId)
  }

  return {
    bankId: bank?.id ?? user.bankId,
    branchId: branch?.id ?? user.branchId,
    bank,
    branch,
  }
}

function scopeIds(user: AuthUser) {
  const resolved = resolvePlatformMembership(user)
  return {
    bankId: resolved.bankId ?? user.bankId,
    branchId: resolved.branchId ?? user.branchId,
  }
}

function assertBankScope(user: AuthUser, bankId?: string): ApiFailure | null {
  if (user.role === 'admin') return null
  const scopedBankId = scopeIds(user).bankId
  if (!bankId || (scopedBankId !== bankId && user.bankId !== bankId)) {
    return fail('Cross-bank access is not permitted.', 'BANK_SCOPE')
  }
  return null
}

function assertBranchScope(user: AuthUser, bankId?: string, branchId?: string): ApiFailure | null {
  if (user.role === 'admin') return null
  const bankErr = assertBankScope(user, bankId)
  if (bankErr) return bankErr
  if (user.role === 'manager' && branchId) {
    const scopedBranchId = scopeIds(user).branchId
    if (scopedBranchId !== branchId && user.branchId !== branchId) {
      return fail('Cross-branch access is not permitted.', 'BRANCH_SCOPE')
    }
  }
  return null
}

function assertCustomerScope(user: AuthUser, customerId?: string): ApiFailure | null {
  if (user.role === 'admin') return null
  if (user.role === 'manager') {
    const { bankId, branchId } = scopeIds(user)
    if (!customerId || !customerInBranch(getPlatformState(), customerId, bankId, branchId)) {
      return fail('Customer is outside your branch scope.', 'CUSTOMER_SCOPE')
    }
    return null
  }
  if (user.role === 'customer' && user.customerId !== customerId) {
    return fail('You may only access your own records.', 'CUSTOMER_SCOPE')
  }
  return null
}

function findBankName(state: PlatformState, bankId: string) {
  return state.banks.find((b) => b.id === bankId)?.name ?? bankId
}

function findBranchName(state: PlatformState, branchId: string) {
  return state.branches.find((b) => b.id === branchId)?.name ?? branchId
}

function customerInBranch(full: PlatformState, customerId: string, bankId?: string, branchId?: string) {
  return full.accounts.some(
    (a) => a.customerId === customerId && a.bankId === bankId && a.branchId === branchId,
  ) || full.users.some(
    (u) =>
      (u.id === customerId ||
        (customerId === 'CUS-RAHUL' && u.email === 'rahul.sharma@novabank.com') ||
        (customerId === 'CUS-ANITA' && u.email === 'anita.desai@novabank.com')) &&
      u.bankId === bankId &&
      u.branchId === branchId,
  )
}

function accountsForPlatformCustomer(state: PlatformState, platformUser: PlatformUser) {
  return state.accounts.filter((account) => {
    if (account.customerId === platformUser.id) return true
    if (account.customer === platformUser.name && account.branchId === platformUser.branchId) {
      return true
    }
    if (
      platformUser.email === 'rahul.sharma@novabank.com' &&
      account.customerId === 'CUS-RAHUL'
    ) {
      return true
    }
    if (
      platformUser.email === 'anita.desai@novabank.com' &&
      account.customerId === 'CUS-ANITA'
    ) {
      return true
    }
    return false
  })
}

export function getScopedSnapshot(user: AuthUser | null): PlatformState {
  const full = getPlatformState()
  const state = structuredClone(full)
  if (!user || user.role === 'admin') return state

  if (user.role === 'manager') {
    const { bankId, branchId } = scopeIds(user)
    state.banks = full.banks.filter((b) => b.id === bankId)
    state.branches = full.branches.filter((b) => b.id === branchId)
    state.users = full.users.filter((u) => u.bankId === bankId && u.branchId === branchId)
    state.employees = full.employees.filter((e) => e.bankId === bankId && e.branchId === branchId)
    state.accounts = full.accounts.filter((a) => a.bankId === bankId && a.branchId === branchId)
    state.transactions = full.transactions.filter((t) => {
      const account = full.accounts.find((a) => a.id === t.accountId)
      return t.bankId === bankId && account?.branchId === branchId
    })
    state.loans = full.loans.filter(
      (l) => l.bankId === bankId && customerInBranch(full, l.customerId, bankId, branchId),
    )
    state.cards = full.cards.filter(
      (c) => c.bankId === bankId && customerInBranch(full, c.customerId, bankId, branchId),
    )
    state.fundTransfers = full.fundTransfers.filter((f) => {
      if (f.bankId !== bankId) return false
      if (f.branchId && branchId && f.branchId !== branchId) return false
      return true
    })
    state.kycRequests = full.kycRequests.filter(
      (k) => k.bankId === bankId && customerInBranch(full, k.customerId, bankId, branchId),
    )
    state.complaints = full.complaints.filter(
      (c) => c.bankId === bankId && customerInBranch(full, c.customerId, bankId, branchId),
    )
    state.notifications = full.notifications.filter(
      (n) =>
        (n.audience === 'manager' || n.audience === 'all') &&
        (!n.bankId || n.bankId === bankId) &&
        (!n.branchId || n.branchId === branchId),
    )
    state.auditLogs = full.auditLogs.filter((a) => !a.bankId || a.bankId === bankId)
    state.beneficiaries = []
    state.customerProfiles = []
    state.counterSlips = full.counterSlips.filter(
      (s) => s.bankId === bankId && s.branchId === branchId,
    )
    state.dayCashSessions = full.dayCashSessions.filter(
      (s) => s.bankId === bankId && s.branchId === branchId,
    )
    return state
  }

  const customerId = user.customerId
  const customerScope = scopeIds(user)
  state.banks = full.banks.filter((b) => b.id === customerScope.bankId)
  state.branches = full.branches.filter((b) => b.id === customerScope.branchId)
  state.users = full.users.filter((u) => u.email === user.email || u.id === customerId)
  state.employees = []
  state.accounts = full.accounts.filter(
    (a) =>
      a.customerId === customerId ||
      (user.email === 'rahul.sharma@novabank.com' && a.customerId === 'CUS-RAHUL') ||
      (user.email === 'anita.desai@novabank.com' && a.customerId === 'CUS-ANITA'),
  )
  state.transactions = full.transactions.filter((t) => t.customerId === customerId)
  state.loans = full.loans.filter((l) => l.customerId === customerId)
  state.cards = full.cards.filter((c) => c.customerId === customerId)
  state.fundTransfers = full.fundTransfers.filter((f) => f.sender === user.name)
  state.kycRequests = full.kycRequests.filter((k) => k.customerId === customerId)
  state.complaints = full.complaints.filter((c) => c.customerId === customerId)
  state.notifications = full.notifications.filter(
    (n) =>
      (n.audience === 'customer' || n.audience === 'all') &&
      (!n.customerId || n.customerId === customerId),
  )
  state.auditLogs = []
  state.beneficiaries = full.beneficiaries.filter((b) => b.customerId === customerId)
  state.customerProfiles = full.customerProfiles.filter((p) => p.customerId === customerId)
  state.counterSlips = full.counterSlips.filter((s) => s.customerId === customerId)
  state.dayCashSessions = []
  return state
}

function customerDailyTransferTotal(customerId: string | undefined, customerName: string) {
  if (!customerId) return 0
  const todayIso = today()
  return getPlatformState()
    .fundTransfers.filter(
      (f) => f.sender === customerName && f.date === todayIso && f.status === 'Success',
    )
    .reduce((sum, f) => sum + f.amount, 0)
}

function isBeneficiaryReady(ben: Beneficiary) {
  if (!ben.status || ben.status === 'Active') return true
  if (!ben.addedOn) return false
  const added = new Date(`${ben.addedOn}T00:00:00`).getTime()
  const coolingMs = 24 * 60 * 60 * 1000
  return Date.now() - added >= coolingMs
}

/* -------------------- Banks -------------------- */

export function createBank(
  user: AuthUser,
  payload: Omit<Bank, 'id' | 'branches' | 'customers'> & { branches?: number; customers?: number },
): ApiResult<Bank> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  if (!payload.name.trim() || !payload.code.trim()) {
    return fail('Bank name and code are required.', 'VALIDATION')
  }

  let created!: Bank
  try {
    updatePlatformState((draft) => {
      if (draft.banks.some((b) => b.code.toLowerCase() === payload.code.toLowerCase())) {
        throw Object.assign(new Error('Bank code already exists.'), { code: 'DUPLICATE' })
      }
      created = {
        id: nextId('BNK', draft.banks.map((b) => b.id)),
        name: payload.name.trim(),
        code: payload.code.trim().toUpperCase(),
        contactEmail: payload.contactEmail,
        contactPhone: payload.contactPhone,
        address: payload.address,
        status: payload.status ?? 'Active',
        branches: payload.branches ?? 0,
        customers: payload.customers ?? 0,
      }
      draft.banks.unshift(created)
      writeAudit(draft, user, `Registered participating bank ${created.name}`, 'Info')
      pushNotification(draft, {
        title: `New bank registered: ${created.name}`,
        category: 'New Branch',
        audience: 'admin',
        href: '/admin/banks',
        message: `${created.code} is now available for branch onboarding.`,
      })
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  return ok(created, 'Bank registered.')
}

export function setBankStatus(user: AuthUser, bankId: string, status: Bank['status']): ApiResult<Bank> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  let updated: Bank | undefined
  updatePlatformState((draft) => {
    const bank = draft.banks.find((b) => b.id === bankId)
    if (!bank) throw Object.assign(new Error('Bank not found.'), { code: 'NOT_FOUND' })
    bank.status = status
    updated = { ...bank }
    writeAudit(draft, user, `Set bank ${bank.name} status to ${status}`, 'Warning', bankId)
  })
  if (!updated) return fail('Bank not found.', 'NOT_FOUND')
  return ok(updated, `Bank ${status.toLowerCase()}.`)
}

export function updateBank(
  user: AuthUser,
  bankId: string,
  patch: Partial<Omit<Bank, 'id'>>,
): ApiResult<Bank> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  let updated: Bank | undefined
  updatePlatformState((draft) => {
    const bank = draft.banks.find((b) => b.id === bankId)
    if (!bank) throw Object.assign(new Error('Bank not found.'), { code: 'NOT_FOUND' })
    Object.assign(bank, patch)
    updated = { ...bank }
    writeAudit(draft, user, `Updated bank profile ${bank.name}`, 'Info', bankId)
  })
  if (!updated) return fail('Bank not found.', 'NOT_FOUND')
  return ok(updated, 'Bank updated.')
}

/* -------------------- Branches -------------------- */

export function createBranch(
  user: AuthUser,
  payload: {
    bankId: string
    name: string
    code: string
    city: string
    zone: string
    address: string
    manager: string
    hours?: string
  },
): ApiResult<Branch> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  let created!: Branch
  try {
    updatePlatformState((draft) => {
      const bank = draft.banks.find((b) => b.id === payload.bankId)
      if (!bank) throw Object.assign(new Error('Bank not found.'), { code: 'NOT_FOUND' })
      if (bank.status !== 'Active') {
        throw Object.assign(new Error('Cannot add branch to inactive bank.'), { code: 'BANK_INACTIVE' })
      }
      created = {
        id: nextId('BR-', draft.branches.map((b) => b.id)),
        bankId: bank.id,
        bankName: bank.name,
        name: payload.name,
        code: payload.code,
        city: payload.city,
        zone: payload.zone,
        address: payload.address,
        manager: payload.manager,
        employees: 0,
        status: 'Active',
        hours: payload.hours ?? 'Mon–Sat 9:30 AM – 4:30 PM',
      }
      draft.branches.unshift(created)
      bank.branches += 1
      writeAudit(draft, user, `Registered branch ${created.name} under ${bank.name}`, 'Info', bank.id)
      pushNotification(draft, {
        title: `New branch: ${created.name}`,
        category: 'New Branch',
        audience: 'admin',
        bankId: bank.id,
        href: '/admin/branches',
        message: `${created.code} assigned to ${bank.name}.`,
      })
      pushNotification(draft, {
        title: `Branch activated: ${created.name}`,
        category: 'Operations',
        audience: 'manager',
        bankId: bank.id,
        branchId: created.id,
        href: '/manager/operations',
      })
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  return ok(created, 'Branch registered.')
}

export function setBranchStatus(user: AuthUser, branchId: string, status: string): ApiResult<Branch> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  let updated: Branch | undefined
  updatePlatformState((draft) => {
    const branch = draft.branches.find((b) => b.id === branchId)
    if (!branch) throw Object.assign(new Error('Branch not found.'), { code: 'NOT_FOUND' })
    branch.status = status
    updated = { ...branch }
    writeAudit(draft, user, `Set branch ${branch.name} to ${status}`, 'Warning', branch.bankId)
  })
  if (!updated) return fail('Branch not found.', 'NOT_FOUND')
  return ok(updated, 'Branch status updated.')
}

/* -------------------- Users / Employees -------------------- */

export function createPlatformUser(
  user: AuthUser,
  payload: {
    name: string
    email: string
    role: string
    bankId: string
    branchId?: string
  },
): ApiResult<PlatformUser> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  if (!payload.name.trim() || !payload.email.trim()) {
    return fail('Name and email are required.', 'VALIDATION')
  }
  const roleLower = payload.role.toLowerCase()
  if (roleLower.includes('admin')) {
    return fail(
      'Only one System Administrator is allowed. Administrator accounts cannot be created here.',
      'SINGLE_ADMIN',
    )
  }

  let created!: PlatformUser
  try {
    updatePlatformState((draft) => {
      if (draft.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
        throw Object.assign(new Error('Email already registered.'), { code: 'DUPLICATE' })
      }
      const bank = draft.banks.find((b) => b.id === payload.bankId)
      if (!bank) throw Object.assign(new Error('Bank not found.'), { code: 'NOT_FOUND' })
      const branch = payload.branchId
        ? draft.branches.find((b) => b.id === payload.branchId)
        : undefined
      if (payload.branchId && !branch) {
        throw Object.assign(new Error('Branch not found.'), { code: 'NOT_FOUND' })
      }
      if (branch && branch.bankId !== bank.id) {
        throw Object.assign(new Error('Branch does not belong to selected bank.'), { code: 'VALIDATION' })
      }
      if (roleLower.includes('manager')) {
        if (!branch) {
          throw Object.assign(new Error('Branch Manager must be assigned to a branch.'), {
            code: 'VALIDATION',
          })
        }
        const existingManager =
          Boolean(branch.managerUserId) ||
          draft.users.some(
            (u) =>
              u.branchId === branch.id &&
              u.role.toLowerCase().includes('manager') &&
              u.status !== 'Inactive',
          )
        if (existingManager) {
          throw Object.assign(
            new Error(`Branch ${branch.name} already has a Branch Manager. Only one manager is allowed per branch.`),
            { code: 'MANAGER_EXISTS' },
          )
        }
      }
      created = {
        id: nextId('USR', draft.users.map((u) => u.id)),
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        role: payload.role,
        bankId: bank.id,
        bankName: bank.name,
        branchId: branch?.id,
        branch: branch?.name ?? '—',
        status: 'Active',
      }
      draft.users.unshift(created)
      if (roleLower.includes('manager') && branch) {
        branch.manager = created.name
        branch.managerUserId = created.id
      }
      if (roleLower.includes('customer')) bank.customers += 1
      writeAudit(draft, user, `Created user ${created.name} (${created.role})`, 'Info', bank.id)
      pushNotification(draft, {
        title: 'User Registration',
        category: 'User Registration',
        audience: 'admin',
        bankId: bank.id,
        href: '/admin/users',
        message: `${created.name} registered as ${created.role}.`,
      })
      if (branch) {
        pushNotification(draft, {
          title: `New ${created.role} at ${branch.name}`,
          category: 'User Registration',
          audience: 'manager',
          bankId: bank.id,
          branchId: branch.id,
          href: '/manager/customers',
          message: `${created.name} linked to your branch.`,
        })
      }
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  return ok(created, 'User created.')
}

export function setUserStatus(user: AuthUser, userId: string, status: string): ApiResult<PlatformUser> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  let updated: PlatformUser | undefined
  updatePlatformState((draft) => {
    const target = draft.users.find((u) => u.id === userId)
    if (!target) throw Object.assign(new Error('User not found.'), { code: 'NOT_FOUND' })
    target.status = status
    updated = { ...target }
    writeAudit(draft, user, `Set user ${target.name} to ${status}`, 'Warning', target.bankId)
  })
  if (!updated) return fail('User not found.', 'NOT_FOUND')
  return ok(updated, 'User status updated.')
}

export function updatePlatformUser(
  user: AuthUser,
  userId: string,
  patch: Partial<Pick<PlatformUser, 'name' | 'email' | 'role' | 'bankId' | 'branchId' | 'branch' | 'bankName'>>,
): ApiResult<PlatformUser> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  let updated: PlatformUser | undefined
  updatePlatformState((draft) => {
    const target = draft.users.find((u) => u.id === userId)
    if (!target) throw Object.assign(new Error('User not found.'), { code: 'NOT_FOUND' })
    if (patch.bankId) {
      const bank = draft.banks.find((b) => b.id === patch.bankId)
      if (!bank) throw Object.assign(new Error('Bank not found.'), { code: 'NOT_FOUND' })
      target.bankId = bank.id
      target.bankName = bank.name
    }
    if (patch.branchId) {
      const branch = draft.branches.find((b) => b.id === patch.branchId)
      if (!branch) throw Object.assign(new Error('Branch not found.'), { code: 'NOT_FOUND' })
      if (branch.bankId !== target.bankId) {
        throw Object.assign(new Error('Branch/bank mismatch.'), { code: 'VALIDATION' })
      }
      target.branchId = branch.id
      target.branch = branch.name
    }
    if (patch.name) target.name = patch.name
    if (patch.email) target.email = patch.email
    if (patch.role) target.role = patch.role
    updated = { ...target }
    writeAudit(draft, user, `Updated user ${target.name}`, 'Info', target.bankId)
  })
  if (!updated) return fail('User not found.', 'NOT_FOUND')
  return ok(updated, 'User updated.')
}

export function createEmployee(
  user: AuthUser,
  payload: {
    name: string
    email: string
    designation: string
    bankId: string
    branchId: string
  },
): ApiResult<Employee> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  let created!: Employee
  try {
    updatePlatformState((draft) => {
      const bank = draft.banks.find((b) => b.id === payload.bankId)
      const branch = draft.branches.find((b) => b.id === payload.branchId)
      if (!bank || !branch) throw Object.assign(new Error('Bank or branch not found.'), { code: 'NOT_FOUND' })
      if (branch.bankId !== bank.id) {
        throw Object.assign(new Error('Branch does not belong to bank.'), { code: 'VALIDATION' })
      }
      created = {
        id: nextId('EMP', draft.employees.map((e) => e.id)),
        name: payload.name,
        email: payload.email,
        designation: payload.designation,
        bankId: bank.id,
        bankName: bank.name,
        branchId: branch.id,
        branch: branch.name,
        status: 'Active',
      }
      draft.employees.unshift(created)
      branch.employees += 1
      writeAudit(draft, user, `Created employee ${created.name}`, 'Info', bank.id)
      pushNotification(draft, {
        title: `Staff assigned: ${created.name}`,
        category: 'Operations',
        audience: 'manager',
        bankId: bank.id,
        branchId: branch.id,
        href: '/manager/operations',
      })
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  return ok(created, 'Employee created.')
}

export function setEmployeeStatus(
  user: AuthUser,
  employeeId: string,
  status: string,
): ApiResult<Employee> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  let updated: Employee | undefined
  updatePlatformState((draft) => {
    const emp = draft.employees.find((e) => e.id === employeeId)
    if (!emp) throw Object.assign(new Error('Employee not found.'), { code: 'NOT_FOUND' })
    emp.status = status
    updated = { ...emp }
    writeAudit(draft, user, `Set employee ${emp.name} to ${status}`, 'Info', emp.bankId)
  })
  if (!updated) return fail('Employee not found.', 'NOT_FOUND')
  return ok(updated, 'Employee status updated.')
}

/* -------------------- Accounts -------------------- */

export function setAccountStatus(
  user: AuthUser,
  accountId: string,
  status: string,
): ApiResult<AccountRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin', 'manager'])
  if (authErr) return authErr
  let updated: AccountRecord | undefined
  try {
    updatePlatformState((draft) => {
      const account = draft.accounts.find((a) => a.id === accountId)
      if (!account) throw Object.assign(new Error('Account not found.'), { code: 'NOT_FOUND' })
      const scopeErr = assertBranchScope(user, account.bankId, account.branchId)
      if (scopeErr) throw Object.assign(new Error(scopeErr.message), { code: scopeErr.errorCode })
      account.status = status
      updated = { ...account }
      writeAudit(
        draft,
        user,
        `Set account ${account.id} to ${status}`,
        status === 'Frozen' ? 'Critical' : 'Warning',
        account.bankId,
      )
      pushNotification(draft, {
        title: `Account ${status}: ${account.maskedNumber}`,
        category: 'Transactions',
        audience: 'customer',
        customerId: account.customerId,
        bankId: account.bankId,
        href: '/customer/accounts',
        message: `Your ${account.type} account is now ${status}.`,
      })
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  if (!updated) return fail('Account not found.', 'NOT_FOUND')
  return ok(updated, `Account ${status.toLowerCase()}.`)
}

/* -------------------- Transactions / Transfers -------------------- */

export function flagTransaction(
  user: AuthUser,
  transactionId: string,
  status: string,
): ApiResult<TransactionRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin', 'manager'])
  if (authErr) return authErr
  let updated: TransactionRecord | undefined
  try {
    updatePlatformState((draft) => {
      const txn = draft.transactions.find((t) => t.id === transactionId)
      if (!txn) throw Object.assign(new Error('Transaction not found.'), { code: 'NOT_FOUND' })
      const scopeErr = assertBankScope(user, txn.bankId)
      if (scopeErr) throw Object.assign(new Error(scopeErr.message), { code: scopeErr.errorCode })
      txn.status = status
      updated = { ...txn }
      writeAudit(draft, user, `Transaction ${txn.id} set to ${status}`, 'Warning', txn.bankId)
      if (status === 'Flagged') {
        pushNotification(draft, {
          title: `Transaction flagged: ${txn.id}`,
          category: 'Security Alerts',
          audience: 'admin',
          bankId: txn.bankId,
          href: '/admin/transactions',
        })
      }
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  if (!updated) return fail('Transaction not found.', 'NOT_FOUND')
  return ok(updated, 'Transaction updated.')
}

export function executeCustomerTransfer(
  user: AuthUser,
  payload: {
    fromAccountId: string
    toAccountId?: string
    beneficiaryId?: string
    amount: number
    remarks?: string
    mode: 'own' | 'within' | 'other'
  },
): ApiResult<{ transfer: FundTransferRecord; debitTxn: TransactionRecord; creditTxn?: TransactionRecord }> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr

  const settings = getPlatformState().settings
  if (!payload.amount || payload.amount <= 0) return fail('Enter a valid amount.', 'VALIDATION')
  if (payload.amount > settings.maxTransferLimit) {
    return fail(`Amount exceeds per-transfer limit of ₹${settings.maxTransferLimit.toLocaleString('en-IN')}.`, 'LIMIT')
  }
  const spentToday = customerDailyTransferTotal(user.customerId, user.name)
  if (spentToday + payload.amount > settings.dailyTransferLimit) {
    return fail(
      `Amount exceeds remaining daily limit of ₹${Math.max(0, settings.dailyTransferLimit - spentToday).toLocaleString('en-IN')}.`,
      'DAILY_LIMIT',
    )
  }

  const needsApproval = payload.amount >= settings.highValueTransferThreshold

  let result!: {
    transfer: FundTransferRecord
    debitTxn: TransactionRecord
    creditTxn?: TransactionRecord
  }

  try {
    updatePlatformState((draft) => {
      const from = draft.accounts.find((a) => a.id === payload.fromAccountId)
      if (!from) throw Object.assign(new Error('Source account not found.'), { code: 'NOT_FOUND' })
      if (from.customerId !== user.customerId) {
        throw Object.assign(new Error('Unauthorized source account.'), { code: 'FORBIDDEN' })
      }
      if (from.status !== 'Active') {
        throw Object.assign(new Error('Source account is not active for transfers.'), {
          code: 'ACCOUNT_STATUS',
        })
      }
      if (from.balance < payload.amount) {
        throw Object.assign(new Error('Insufficient balance.'), { code: 'INSUFFICIENT_FUNDS' })
      }

      let to: AccountRecord | undefined
      let receiverLabel = ''
      if (payload.mode === 'own' || payload.toAccountId) {
        to = draft.accounts.find((a) => a.id === payload.toAccountId)
        if (!to) throw Object.assign(new Error('Destination account not found.'), { code: 'NOT_FOUND' })
        if (payload.mode === 'own' && to.customerId !== user.customerId) {
          throw Object.assign(new Error('Own-account transfer destination mismatch.'), {
            code: 'VALIDATION',
          })
        }
        if (to.status !== 'Active') {
          throw Object.assign(new Error('Destination account cannot receive funds.'), {
            code: 'ACCOUNT_STATUS',
          })
        }
        if (to.id === from.id) {
          throw Object.assign(new Error('Source and destination must differ.'), { code: 'VALIDATION' })
        }
        receiverLabel = to.customer
      } else if (payload.beneficiaryId) {
        const ben = draft.beneficiaries.find((b) => b.id === payload.beneficiaryId)
        if (!ben || ben.customerId !== user.customerId) {
          throw Object.assign(new Error('Invalid beneficiary.'), { code: 'VALIDATION' })
        }
        if (!isBeneficiaryReady(ben)) {
          throw Object.assign(
            new Error('Beneficiary is in a 24-hour cooling period. Transfers are blocked until Active.'),
            { code: 'COOLING' },
          )
        }
        if (ben.status === 'Cooling') ben.status = 'Active'
        to = draft.accounts.find((a) => a.maskedNumber === ben.accountMasked)
        receiverLabel = ben.name
        if (to && to.status !== 'Active') {
          throw Object.assign(new Error('Beneficiary account cannot receive funds.'), {
            code: 'ACCOUNT_STATUS',
          })
        }
      } else {
        throw Object.assign(new Error('Destination is required.'), { code: 'VALIDATION' })
      }

      const transferId = nextId('FT', draft.fundTransfers.map((f) => f.id))
      const modeLabel =
        payload.mode === 'other' ? 'NEFT' : payload.mode === 'within' ? 'IMPS' : 'Internal'

      // High-value: hold funds in queue until branch manager approves.
      if (needsApproval) {
        const transfer: FundTransferRecord = {
          id: transferId,
          bankId: from.bankId,
          bankName: from.bankName,
          sender: from.customer,
          receiver: receiverLabel,
          amount: payload.amount,
          mode: modeLabel,
          status: 'Pending Approval',
          date: today(),
          customerId: from.customerId,
          fromAccountId: from.id,
          toAccountId: to?.id,
          beneficiaryId: payload.beneficiaryId,
          branchId: from.branchId,
          requiresApproval: true,
          remarks: payload.remarks,
        }
        draft.fundTransfers.unshift(transfer)
        writeAudit(
          draft,
          user,
          `High-value transfer ${transferId} awaiting approval (₹${payload.amount})`,
          'Warning',
          from.bankId,
        )
        pushNotification(draft, {
          title: `Approval needed · ${transferId}`,
          category: 'Transactions',
          audience: 'manager',
          bankId: from.bankId,
          branchId: from.branchId,
          href: '/manager/customers',
          message: `${from.customer} requested ₹${payload.amount.toLocaleString('en-IN')} to ${receiverLabel}.`,
        })
        pushNotification(draft, {
          title: `Transfer pending approval · ${transferId}`,
          category: 'Transactions',
          audience: 'customer',
          customerId: from.customerId,
          href: '/customer/transfers',
          message: `₹${payload.amount.toLocaleString('en-IN')} is waiting for branch approval.`,
        })
        const placeholderDebit: TransactionRecord = {
          id: nextId('TXN', draft.transactions.map((t) => t.id)),
          bankId: from.bankId,
          bankName: from.bankName,
          accountId: from.id,
          sourceAccount: from.maskedNumber,
          destinationAccount: to?.maskedNumber ?? receiverLabel,
          type: 'Transfer',
          amount: -payload.amount,
          date: today(),
          status: 'Pending',
          description: payload.remarks || `Pending approval · ${transferId}`,
          customerId: from.customerId,
        }
        draft.transactions.unshift(placeholderDebit)
        result = { transfer, debitTxn: placeholderDebit }
        return
      }

      from.balance -= payload.amount
      if (to) to.balance += payload.amount

      const debitId = nextId('TXN', draft.transactions.map((t) => t.id))
      const creditId = nextId('TXN', [...draft.transactions.map((t) => t.id), debitId])

      const debitTxn: TransactionRecord = {
        id: debitId,
        bankId: from.bankId,
        bankName: from.bankName,
        accountId: from.id,
        sourceAccount: from.maskedNumber,
        destinationAccount: to?.maskedNumber ?? receiverLabel,
        type: 'Transfer',
        amount: -payload.amount,
        date: today(),
        status: 'Success',
        description: payload.remarks || `Transfer ${payload.mode}`,
        customerId: from.customerId,
      }

      let creditTxn: TransactionRecord | undefined
      if (to) {
        creditTxn = {
          id: creditId,
          bankId: to.bankId,
          bankName: to.bankName,
          accountId: to.id,
          sourceAccount: from.maskedNumber,
          destinationAccount: to.maskedNumber,
          type: 'Transfer',
          amount: payload.amount,
          date: today(),
          status: 'Success',
          description: payload.remarks || `Transfer from ${from.customer}`,
          customerId: to.customerId,
        }
        draft.transactions.unshift(creditTxn)
      }

      draft.transactions.unshift(debitTxn)

      const transfer: FundTransferRecord = {
        id: transferId,
        bankId: from.bankId,
        bankName: from.bankName,
        sender: from.customer,
        receiver: receiverLabel,
        amount: payload.amount,
        mode: modeLabel,
        status: 'Success',
        date: today(),
        customerId: from.customerId,
        fromAccountId: from.id,
        toAccountId: to?.id,
        branchId: from.branchId,
      }
      draft.fundTransfers.unshift(transfer)

      writeAudit(
        draft,
        user,
        `Transfer ${transferId}: ₹${payload.amount} from ${from.id}`,
        'Info',
        from.bankId,
      )

      if (draft.settings.notifyOnTransfers) {
        pushNotification(draft, {
          title: `Transfer successful · ${transferId}`,
          category: 'Transactions',
          audience: 'customer',
          customerId: from.customerId,
          href: '/customer/transactions',
          message: `₹${payload.amount.toLocaleString('en-IN')} sent to ${receiverLabel}.`,
        })
        if (to && to.customerId !== from.customerId) {
          pushNotification(draft, {
            title: `Funds received · ${transferId}`,
            category: 'Transactions',
            audience: 'customer',
            customerId: to.customerId,
            href: '/customer/transactions',
            message: `₹${payload.amount.toLocaleString('en-IN')} received from ${from.customer}.`,
          })
        }
        pushNotification(draft, {
          title: `Branch transfer alert · ${transferId}`,
          category: 'Transactions',
          audience: 'manager',
          bankId: from.bankId,
          branchId: from.branchId,
          href: '/manager/operations',
        })
      }

      result = { transfer, debitTxn, creditTxn }
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }

  if (needsApproval) {
    return ok(result, 'Transfer submitted for branch manager approval.')
  }
  return ok(result, 'Transfer completed.')
}

export function resolveFundTransfer(
  user: AuthUser,
  transferId: string,
  action: 'Approve' | 'Reject' | 'Retry' | 'Flag' | 'Reverse' | 'Hold',
  note?: string,
): ApiResult<FundTransferRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin', 'manager'])
  if (authErr) return authErr
  let updated: FundTransferRecord | undefined
  try {
    updatePlatformState((draft) => {
      const ft = draft.fundTransfers.find((f) => f.id === transferId)
      if (!ft) throw Object.assign(new Error('Transfer not found.'), { code: 'NOT_FOUND' })
      const scopeErr = assertBankScope(user, ft.bankId)
      if (scopeErr) throw Object.assign(new Error(scopeErr.message), { code: scopeErr.errorCode })
      if (user.role === 'manager' && ft.branchId && user.branchId && ft.branchId !== user.branchId) {
        throw Object.assign(new Error('Transfer is outside your branch.'), { code: 'BRANCH_SCOPE' })
      }

      if (action === 'Approve' || action === 'Retry') {
        if (ft.requiresApproval && ft.status === 'Pending Approval' && ft.fromAccountId) {
          const from = draft.accounts.find((a) => a.id === ft.fromAccountId)
          if (!from) throw Object.assign(new Error('Source account missing.'), { code: 'NOT_FOUND' })
          if (from.balance < ft.amount) {
            throw Object.assign(new Error('Insufficient balance to approve transfer.'), {
              code: 'INSUFFICIENT_FUNDS',
            })
          }
          let to = ft.toAccountId
            ? draft.accounts.find((a) => a.id === ft.toAccountId)
            : undefined
          from.balance -= ft.amount
          if (to) to.balance += ft.amount

          draft.transactions
            .filter((t) => t.description?.includes(ft.id) && t.status === 'Pending')
            .forEach((t) => {
              t.status = 'Success'
            })

          if (to) {
            draft.transactions.unshift({
              id: nextId('TXN', draft.transactions.map((t) => t.id)),
              bankId: to.bankId,
              bankName: to.bankName,
              accountId: to.id,
              sourceAccount: from.maskedNumber,
              destinationAccount: to.maskedNumber,
              type: 'Transfer',
              amount: ft.amount,
              date: today(),
              status: 'Success',
              description: ft.remarks || `Transfer from ${from.customer}`,
              customerId: to.customerId,
            })
          }
        }
        ft.status = 'Success'
        ft.requiresApproval = false
      } else if (action === 'Reject') {
        ft.status = 'Rejected'
        ft.requiresApproval = false
        draft.transactions
          .filter((t) => t.description?.includes(ft.id) && t.status === 'Pending')
          .forEach((t) => {
            t.status = 'Failed'
          })
      } else if (action === 'Flag' || action === 'Hold') {
        ft.status = 'On Hold'
      } else if (action === 'Reverse') {
        ft.status = 'Reversed'
      }

      updated = { ...ft }
      writeAudit(
        draft,
        user,
        `${action} fund transfer ${ft.id}${note ? `: ${note}` : ''}`,
        action === 'Reject' || action === 'Hold' ? 'Warning' : 'Info',
        ft.bankId,
      )
      if (ft.customerId) {
        pushNotification(draft, {
          title: `Transfer ${ft.status}: ${ft.id}`,
          category: 'Transactions',
          audience: 'customer',
          customerId: ft.customerId,
          href: '/customer/transfers',
          message: note || `Your transfer ${ft.id} is now ${ft.status}.`,
        })
      }
      pushNotification(draft, {
        title: `Fund transfer ${ft.status}: ${ft.id}`,
        category: 'Transactions',
        audience: 'admin',
        bankId: ft.bankId,
        href: '/admin/fund-transfers',
      })
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  if (!updated) return fail('Transfer not found.', 'NOT_FOUND')
  return ok(updated, `Transfer ${action.toLowerCase()}d.`)
}

/* -------------------- Loans -------------------- */

export function applyLoan(
  user: AuthUser,
  payload: { category: string; amount: number; interestRate?: number },
): ApiResult<LoanRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr
  if (!payload.amount || payload.amount <= 0) return fail('Enter a valid loan amount.', 'VALIDATION')

  let created!: LoanRecord
  updatePlatformState((draft) => {
    const bankId = user.bankId ?? 'BNK001'
    created = {
      id: nextId('LN', draft.loans.map((l) => l.id)),
      bankId,
      bankName: findBankName(draft, bankId),
      customerId: user.customerId ?? user.id,
      applicant: user.name,
      category: payload.category,
      amount: payload.amount,
      interestRate: payload.interestRate ?? 11.5,
      appliedOn: today(),
      status: 'Submitted',
      outstanding: 0,
      emi: Math.round(payload.amount / 36),
      scheduleActive: false,
      nextEmiDue: null,
      emisPaid: 0,
    }
    draft.loans.unshift(created)
    writeAudit(draft, user, `Submitted loan ${created.id}`, 'Info', bankId)
    pushNotification(draft, {
      title: `Loan application ${created.id}`,
      category: 'Loans',
      audience: 'manager',
      bankId,
      branchId: user.branchId,
      href: '/manager/customers',
      message: `${user.name} applied for ${payload.category}.`,
    })
    pushNotification(draft, {
      title: `Loan submitted: ${created.id}`,
      category: 'Loans',
      audience: 'admin',
      bankId,
      href: '/admin/loans',
    })
    pushNotification(draft, {
      title: `Application received: ${created.id}`,
      category: 'Loans',
      audience: 'customer',
      customerId: created.customerId,
      href: '/customer/loans',
    })
  })
  return ok(created, 'Loan application submitted.')
}

export function decideLoan(
  user: AuthUser,
  loanId: string,
  decision: 'Approved' | 'Rejected' | 'Under Review' | 'Pending Documents' | 'Disbursed' | 'Escalated',
  reason?: string,
): ApiResult<LoanRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin', 'manager'])
  if (authErr) return authErr
  let updated: LoanRecord | undefined
  try {
    updatePlatformState((draft) => {
      const loan = draft.loans.find((l) => l.id === loanId)
      if (!loan) throw Object.assign(new Error('Loan not found.'), { code: 'NOT_FOUND' })
      const scopeErr = assertBankScope(user, loan.bankId)
      if (scopeErr) throw Object.assign(new Error(scopeErr.message), { code: scopeErr.errorCode })

      if (user.role === 'manager' && decision === 'Approved') {
        if (loan.amount > draft.settings.loanApprovalLimit) {
          throw Object.assign(
            new Error(
              `Amount exceeds branch approval limit (₹${draft.settings.loanApprovalLimit.toLocaleString('en-IN')}). Use Escalate instead.`,
            ),
            { code: 'ESCALATION_REQUIRED' },
          )
        }
        {
          const { bankId: mgrBankId, branchId: mgrBranchId } = scopeIds(user)
          if (!customerInBranch(draft, loan.customerId, mgrBankId, mgrBranchId)) {
            throw Object.assign(new Error('Customer is outside your branch.'), {
              code: 'CUSTOMER_SCOPE',
            })
          }
        }
      }

      loan.status = decision
      if (decision === 'Approved' || decision === 'Disbursed') {
        loan.outstanding = loan.amount
        loan.emi = loan.emi ?? Math.round(loan.amount / 36)
        loan.scheduleActive = true
        loan.emisPaid = loan.emisPaid ?? 0
        if (!loan.nextEmiDue) {
          const due = new Date()
          due.setMonth(due.getMonth() + 1)
          loan.nextEmiDue = due.toISOString().slice(0, 10)
        }
      }
      updated = { ...loan }
      writeAudit(
        draft,
        user,
        `Loan ${loan.id} → ${decision}${reason ? `: ${reason}` : ''}`,
        decision === 'Rejected' || decision === 'Escalated' ? 'Warning' : 'Info',
        loan.bankId,
      )
      pushNotification(draft, {
        title: `Loan ${decision}: ${loan.id}`,
        category: 'Loans',
        audience: 'customer',
        customerId: loan.customerId,
        href: '/customer/loans',
        message: reason || `Your ${loan.category} application is ${decision}.`,
      })
      if (decision === 'Approved' || decision === 'Disbursed' || decision === 'Escalated') {
        pushNotification(draft, {
          title: `Loan ${decision}: ${loan.id}`,
          category: 'Loans',
          audience: 'admin',
          bankId: loan.bankId,
          href: '/admin/loans',
          message:
            decision === 'Escalated'
              ? reason || `Branch manager escalated ${loan.id} for admin decision.`
              : undefined,
        })
      }
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  if (!updated) return fail('Loan not found.', 'NOT_FOUND')
  return ok(updated, `Loan ${decision.toLowerCase()}.`)
}

export function escalateLoan(user: AuthUser, loanId: string, reason?: string) {
  return decideLoan(user, loanId, 'Escalated', reason || 'Escalated to platform admin for approval.')
}

/* -------------------- Cards -------------------- */

export function setCardStatus(
  user: AuthUser,
  cardId: string,
  status: string,
): ApiResult<CardRecord> {
  const authErr = assertAuthenticated(user)
  if (authErr) return authErr
  if (!['admin', 'manager', 'customer'].includes(user.role)) {
    return fail('Forbidden.', 'FORBIDDEN')
  }

  let updated: CardRecord | undefined
  try {
    updatePlatformState((draft) => {
      const card = draft.cards.find((c) => c.id === cardId)
      if (!card) throw Object.assign(new Error('Card not found.'), { code: 'NOT_FOUND' })
      if (user.role === 'customer') {
        const scopeErr = assertCustomerScope(user, card.customerId)
        if (scopeErr) throw Object.assign(new Error(scopeErr.message), { code: scopeErr.errorCode })
      } else {
        const scopeErr = assertBankScope(user, card.bankId)
        if (scopeErr) throw Object.assign(new Error(scopeErr.message), { code: scopeErr.errorCode })
      }
      card.status = status
      updated = { ...card }
      writeAudit(draft, user, `Card ${card.id} set to ${status}`, 'Warning', card.bankId)
      pushNotification(draft, {
        title: `Card ${status}: ****${card.last4}`,
        category: 'Cards',
        audience: 'customer',
        customerId: card.customerId,
        href: '/customer/cards',
      })
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  if (!updated) return fail('Card not found.', 'NOT_FOUND')
  return ok(updated, `Card ${status.toLowerCase()}.`)
}

export function requestCard(
  user: AuthUser,
  payload: { type: string; network: string },
): ApiResult<CardRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr
  let created!: CardRecord
  updatePlatformState((draft) => {
    const bankId = user.bankId ?? 'BNK001'
    created = {
      id: nextId('CARD', draft.cards.map((c) => c.id)),
      bankId,
      bankName: findBankName(draft, bankId),
      customerId: user.customerId ?? user.id,
      holder: user.name,
      type: payload.type,
      network: payload.network,
      last4: String(Math.floor(1000 + Math.random() * 9000)),
      expiry: '12/30',
      status: 'Pending Approval',
      limit: payload.type === 'Credit' ? 100000 : undefined,
    }
    draft.cards.unshift(created)
    writeAudit(draft, user, `Requested card ${created.id}`, 'Info', bankId)
    pushNotification(draft, {
      title: `Card request ${created.id}`,
      category: 'Cards',
      audience: 'manager',
      bankId,
      branchId: user.branchId,
      href: '/manager/customers',
      message: `${user.name} requested a ${payload.type} card.`,
    })
    pushNotification(draft, {
      title: `Card request received · ${created.id}`,
      category: 'Cards',
      audience: 'customer',
      customerId: created.customerId,
      href: '/customer/cards',
      message: 'Your card request is pending branch approval.',
    })
  })
  return ok(created, 'Card request submitted.')
}

export function decideCardRequest(
  user: AuthUser,
  cardId: string,
  decision: 'Approved' | 'Rejected',
  reason?: string,
): ApiResult<CardRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin', 'manager'])
  if (authErr) return authErr
  let updated: CardRecord | undefined
  try {
    updatePlatformState((draft) => {
      const card = draft.cards.find((c) => c.id === cardId)
      if (!card) throw Object.assign(new Error('Card not found.'), { code: 'NOT_FOUND' })
      const scopeErr = assertBankScope(user, card.bankId)
      if (scopeErr) throw Object.assign(new Error(scopeErr.message), { code: scopeErr.errorCode })
      if (user.role === 'manager') {
        if (!customerInBranch(draft, card.customerId, user.bankId, user.branchId)) {
          throw Object.assign(new Error('Customer is outside your branch.'), { code: 'CUSTOMER_SCOPE' })
        }
      }
      if (card.status !== 'Pending Approval' && card.status !== 'Pending') {
        throw Object.assign(new Error('Only pending card requests can be decided.'), {
          code: 'STATUS',
        })
      }
      card.status = decision === 'Approved' ? 'Active' : 'Rejected'
      if (decision === 'Approved' && !card.dailyLimit && card.limit) {
        card.dailyLimit = Math.min(card.limit, 50000)
      }
      updated = { ...card }
      writeAudit(
        draft,
        user,
        `Card ${card.id} → ${card.status}${reason ? `: ${reason}` : ''}`,
        decision === 'Rejected' ? 'Warning' : 'Info',
        card.bankId,
      )
      pushNotification(draft, {
        title: `Card ${card.status}: ****${card.last4}`,
        category: 'Cards',
        audience: 'customer',
        customerId: card.customerId,
        href: '/customer/cards',
        message: reason || `Your ${card.type} card request was ${decision.toLowerCase()}.`,
      })
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  if (!updated) return fail('Card not found.', 'NOT_FOUND')
  return ok(updated, `Card request ${decision.toLowerCase()}.`)
}

/* -------------------- KYC -------------------- */

export function decideKyc(
  user: AuthUser,
  kycId: string,
  decision: 'Approved' | 'Rejected' | 'Under Review' | 'Resubmission Required',
  reason?: string,
): ApiResult<KycRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin', 'manager'])
  if (authErr) return authErr
  let updated: KycRecord | undefined
  try {
    updatePlatformState((draft) => {
      const kyc = draft.kycRequests.find((k) => k.id === kycId)
      if (!kyc) throw Object.assign(new Error('KYC request not found.'), { code: 'NOT_FOUND' })
      const scopeErr = assertBankScope(user, kyc.bankId)
      if (scopeErr) throw Object.assign(new Error(scopeErr.message), { code: scopeErr.errorCode })
      if (user.role === 'manager') {
        if (!customerInBranch(draft, kyc.customerId, user.bankId, user.branchId)) {
          throw Object.assign(new Error('KYC is outside your branch.'), { code: 'CUSTOMER_SCOPE' })
        }
      }
      kyc.status = decision
      updated = { ...kyc }

      const related = draft.users.find(
        (u) =>
          u.id === kyc.customerId ||
          u.name === kyc.customer ||
          (kyc.customerId === 'CUS-RAHUL' && u.email === 'rahul.sharma@novabank.com'),
      )
      if (related && decision === 'Approved') related.status = 'Active'
      if (related && decision === 'Rejected') related.status = 'Pending'

      // Production onboarding: approved KYC opens a savings account when none exist.
      if (decision === 'Approved') {
        const hasAccount = draft.accounts.some((a) => a.customerId === kyc.customerId)
        if (!hasAccount) {
          const customerBranch =
            draft.branches.find((b) => b.id === related?.branchId) ??
            draft.branches.find((b) => b.bankId === kyc.bankId && b.status === 'Active')
          const last4 = String(Math.floor(1000 + Math.random() * 9000))
          draft.accounts.unshift({
            id: nextId('ACC', draft.accounts.map((a) => a.id)),
            maskedNumber: `XXXXXX${last4}`,
            customerId: kyc.customerId,
            customer: kyc.customer,
            bankId: kyc.bankId,
            bankName: kyc.bankName,
            branchId: customerBranch?.id ?? related?.branchId ?? '',
            branch: customerBranch?.name ?? related?.branch ?? '—',
            type: 'Savings',
            balance: 0,
            status: 'Active',
            openedOn: today(),
          })
          pushNotification(draft, {
            title: 'Savings account activated',
            category: 'Transactions',
            audience: 'customer',
            customerId: kyc.customerId,
            bankId: kyc.bankId,
            href: '/customer/accounts',
            message: `Your ${kyc.bankName} savings account is ready to use.`,
          })
        }
      }

      writeAudit(
        draft,
        user,
        `KYC ${kyc.id} → ${decision}${reason ? `: ${reason}` : ''}`,
        'Info',
        kyc.bankId,
      )
      if (draft.settings.notifyOnKyc) {
        pushNotification(draft, {
          title: `KYC ${decision}: ${kyc.id}`,
          category: 'KYC',
          audience: 'customer',
          customerId: kyc.customerId,
          href: '/customer/profile',
          message:
            reason ||
            (decision === 'Approved'
              ? `Your KYC is approved. Your ${kyc.bankName} account is now active.`
              : `Your KYC is ${decision}.`),
        })
      }
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  if (!updated) return fail('KYC request not found.', 'NOT_FOUND')
  return ok(updated, `KYC ${decision.toLowerCase()}.`)
}

/* -------------------- Complaints -------------------- */

export function createComplaint(
  user: AuthUser,
  payload: {
    subject: string
    category: string
    priority?: string
    description?: string
    linkedTransactionId?: string
  },
): ApiResult<ComplaintRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr
  if (!payload.subject.trim()) return fail('Subject is required.', 'VALIDATION')

  let created!: ComplaintRecord
  try {
    updatePlatformState((draft) => {
      const bankId = user.bankId ?? 'BNK001'
      if (payload.linkedTransactionId) {
        const txn = draft.transactions.find((t) => t.id === payload.linkedTransactionId)
        if (!txn || txn.customerId !== user.customerId) {
          throw Object.assign(new Error('Linked transaction not found in your history.'), {
            code: 'NOT_FOUND',
          })
        }
      }
      const description = payload.description?.trim() || undefined
      created = {
        id: nextId('CP', draft.complaints.map((c) => c.id)),
        bankId,
        bankName: findBankName(draft, bankId),
        customerId: user.customerId ?? user.id,
        customer: user.name,
        subject: payload.subject.trim(),
        category: payload.category,
        priority: payload.priority ?? 'Medium',
        status: 'Open',
        updated: relativeTime(),
        description,
        linkedTransactionId: payload.linkedTransactionId,
        messages: description
          ? [
              {
                id: nextId('MSG', []),
                at: nowStamp(),
                author: user.name,
                role: 'customer',
                body: description,
              },
            ]
          : [],
      }
      draft.complaints.unshift(created)
      writeAudit(draft, user, `Opened complaint ${created.id}`, 'Info', bankId)
      if (draft.settings.notifyOnComplaints) {
        pushNotification(draft, {
          title: `Complaint ${created.id}: ${created.subject}`,
          category: 'Complaints',
          audience: 'manager',
          bankId,
          branchId: user.branchId,
          href: '/manager/customers',
        })
        pushNotification(draft, {
          title: `New complaint ${created.id}`,
          category: 'Complaints',
          audience: 'admin',
          bankId,
          href: '/admin/support',
        })
      }
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  return ok(created, 'Complaint submitted.')
}

export function advanceComplaint(
  user: AuthUser,
  complaintId: string,
  status: string,
  note?: string,
): ApiResult<ComplaintRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin', 'manager'])
  if (authErr) return authErr
  let updated: ComplaintRecord | undefined
  try {
    updatePlatformState((draft) => {
      const complaint = draft.complaints.find((c) => c.id === complaintId)
      if (!complaint) throw Object.assign(new Error('Complaint not found.'), { code: 'NOT_FOUND' })
      const scopeErr = assertBankScope(user, complaint.bankId)
      if (scopeErr) throw Object.assign(new Error(scopeErr.message), { code: scopeErr.errorCode })
      complaint.status = status
      complaint.updated = relativeTime()
      updated = { ...complaint }
      writeAudit(
        draft,
        user,
        `Complaint ${complaint.id} → ${status}${note ? `: ${note}` : ''}`,
        status === 'Escalated' ? 'Warning' : 'Info',
        complaint.bankId,
      )
      pushNotification(draft, {
        title: `Ticket ${complaint.id} is ${status}`,
        category: 'Complaints',
        audience: 'customer',
        customerId: complaint.customerId,
        href: '/customer/support',
        message: note,
      })
      if (status === 'Escalated') {
        pushNotification(draft, {
          title: `Escalated complaint ${complaint.id}`,
          category: 'Complaints',
          audience: 'admin',
          bankId: complaint.bankId,
          href: '/admin/support',
          message: note || 'Branch manager requested admin intervention.',
        })
      }
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  if (!updated) return fail('Complaint not found.', 'NOT_FOUND')
  return ok(updated, 'Complaint updated.')
}

/* -------------------- Notifications / Settings -------------------- */

export function markNotificationRead(
  user: AuthUser,
  notificationId: string,
  read = true,
): ApiResult<NotificationRecord> {
  const authErr = assertAuthenticated(user)
  if (authErr) return authErr
  let updated: NotificationRecord | undefined
  updatePlatformState((draft) => {
    const note = draft.notifications.find((n) => n.id === notificationId)
    if (!note) throw Object.assign(new Error('Notification not found.'), { code: 'NOT_FOUND' })
    note.read = read
    updated = { ...note }
  })
  if (!updated) return fail('Notification not found.', 'NOT_FOUND')
  return ok(updated)
}

export function markAllNotificationsRead(user: AuthUser, audience?: NotificationRecord['audience']) {
  const authErr = assertAuthenticated(user)
  if (authErr) return authErr
  updatePlatformState((draft) => {
    draft.notifications.forEach((n) => {
      if (!audience || n.audience === audience || n.audience === 'all') {
        if (user.role === 'customer' && n.customerId && n.customerId !== user.customerId) return
        if (user.role === 'manager') {
          if (n.bankId && n.bankId !== user.bankId) return
          if (n.branchId && n.branchId !== user.branchId) return
        }
        n.read = true
      }
    })
  })
  return ok(true, 'Notifications marked read.')
}

export function sendAnnouncement(
  user: AuthUser,
  payload: {
    title: string
    message: string
    category: string
    audience: NotificationRecord['audience']
    bankId?: string
    branchId?: string
  },
): ApiResult<NotificationRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  let created!: NotificationRecord
  updatePlatformState((draft) => {
    created = {
      id: nextId('N', draft.notifications.map((n) => n.id)),
      title: payload.title,
      message: payload.message,
      category: payload.category,
      time: relativeTime(),
      read: false,
      audience: payload.audience,
      bankId: payload.bankId,
      branchId: payload.branchId,
      href: '/admin/notifications',
    }
    draft.notifications.unshift(created)
    writeAudit(draft, user, `Announcement: ${payload.title}`, 'Info', payload.bankId)
  })
  return ok(created, 'Announcement sent.')
}

export function updateSettings(
  user: AuthUser,
  patch: Partial<PlatformSettings>,
): ApiResult<PlatformSettings> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['admin'])
  if (authErr) return authErr
  let next!: PlatformSettings
  updatePlatformState((draft) => {
    draft.settings = { ...draft.settings, ...patch }
    next = { ...draft.settings }
    writeAudit(draft, user, 'Updated platform settings', 'Warning')
  })
  return ok(next, 'Settings saved.')
}

export function addBeneficiary(
  user: AuthUser,
  payload: Omit<Beneficiary, 'id' | 'customerId' | 'addedOn' | 'status'>,
): ApiResult<Beneficiary> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr
  if (!payload.name.trim() || !payload.accountMasked.trim() || !payload.ifsc.trim()) {
    return fail('Name, account number and IFSC are required.', 'VALIDATION')
  }
  let created!: Beneficiary
  try {
    updatePlatformState((draft) => {
      const duplicate = draft.beneficiaries.find(
        (b) =>
          b.customerId === (user.customerId ?? user.id) &&
          b.accountMasked === payload.accountMasked.trim(),
      )
      if (duplicate) {
        throw Object.assign(new Error('This beneficiary account is already saved.'), {
          code: 'DUPLICATE',
        })
      }
      created = {
        id: nextId('BEN', draft.beneficiaries.map((b) => b.id)),
        customerId: user.customerId ?? user.id,
        name: payload.name.trim(),
        accountMasked: payload.accountMasked.trim(),
        bankName: payload.bankName.trim() || 'Other Bank',
        ifsc: payload.ifsc.trim().toUpperCase(),
        addedOn: today(),
        status: 'Cooling',
      }
      draft.beneficiaries.unshift(created)
      writeAudit(draft, user, `Added beneficiary ${created.name} (cooling)`, 'Info', user.bankId)
      pushNotification(draft, {
        title: `Beneficiary added · ${created.name}`,
        category: 'Transactions',
        audience: 'customer',
        customerId: created.customerId,
        href: '/customer/transfers',
        message: 'New beneficiaries stay in a 24-hour cooling period before first transfer.',
      })
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  return ok(created, 'Beneficiary added. Cooling period active for 24 hours.')
}

export function removeBeneficiary(user: AuthUser, beneficiaryId: string): ApiResult<true> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr
  try {
    updatePlatformState((draft) => {
      const idx = draft.beneficiaries.findIndex(
        (b) => b.id === beneficiaryId && b.customerId === (user.customerId ?? user.id),
      )
      if (idx < 0) throw Object.assign(new Error('Beneficiary not found.'), { code: 'NOT_FOUND' })
      const [removed] = draft.beneficiaries.splice(idx, 1)
      writeAudit(draft, user, `Removed beneficiary ${removed.name}`, 'Info', user.bankId)
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  return ok(true, 'Beneficiary removed.')
}

/** Demo helper: activate cooling beneficiaries immediately for testing. */
export function activateBeneficiaryNow(user: AuthUser, beneficiaryId: string): ApiResult<Beneficiary> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr
  let updated: Beneficiary | undefined
  try {
    updatePlatformState((draft) => {
      const ben = draft.beneficiaries.find(
        (b) => b.id === beneficiaryId && b.customerId === (user.customerId ?? user.id),
      )
      if (!ben) throw Object.assign(new Error('Beneficiary not found.'), { code: 'NOT_FOUND' })
      ben.status = 'Active'
      updated = { ...ben }
      writeAudit(draft, user, `Activated beneficiary ${ben.name}`, 'Info', user.bankId)
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  if (!updated) return fail('Beneficiary not found.', 'NOT_FOUND')
  return ok(updated, 'Beneficiary is now Active.')
}

export function initiateTransferOtp(
  user: AuthUser,
  payload: {
    fromAccountId: string
    toAccountId?: string
    beneficiaryId?: string
    amount: number
    remarks?: string
    mode: 'own' | 'within' | 'other'
  },
): ApiResult<TransferOtpChallenge> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr

  const preview = executeCustomerTransfer
  void preview
  // Validate without committing by reusing the same guards lightly:
  const settings = getPlatformState().settings
  if (!payload.amount || payload.amount <= 0) return fail('Enter a valid amount.', 'VALIDATION')
  if (payload.amount > settings.maxTransferLimit) {
    return fail(
      `Amount exceeds per-transfer limit of ₹${settings.maxTransferLimit.toLocaleString('en-IN')}.`,
      'LIMIT',
    )
  }
  const spentToday = customerDailyTransferTotal(user.customerId, user.name)
  if (spentToday + payload.amount > settings.dailyTransferLimit) {
    return fail(
      `Amount exceeds remaining daily limit of ₹${Math.max(0, settings.dailyTransferLimit - spentToday).toLocaleString('en-IN')}.`,
      'DAILY_LIMIT',
    )
  }

  const from = getPlatformState().accounts.find((a) => a.id === payload.fromAccountId)
  if (!from || from.customerId !== user.customerId) return fail('Source account not found.', 'NOT_FOUND')
  if (from.status !== 'Active') return fail('Source account is not active for transfers.', 'ACCOUNT_STATUS')
  if (from.balance < payload.amount) return fail('Insufficient balance.', 'INSUFFICIENT_FUNDS')

  let receiver = 'destination'
  if (payload.mode === 'own' || payload.toAccountId) {
    const to = getPlatformState().accounts.find((a) => a.id === payload.toAccountId)
    if (!to) return fail('Destination account not found.', 'NOT_FOUND')
    receiver = to.maskedNumber
  } else if (payload.beneficiaryId) {
    const ben = getPlatformState().beneficiaries.find((b) => b.id === payload.beneficiaryId)
    if (!ben || ben.customerId !== user.customerId) return fail('Invalid beneficiary.', 'VALIDATION')
    if (!isBeneficiaryReady(ben)) {
      return fail(
        'Beneficiary is in a 24-hour cooling period. Activate after cooling or use demo activate.',
        'COOLING',
      )
    }
    receiver = `${ben.name} (${ben.accountMasked})`
  } else {
    return fail('Destination is required.', 'VALIDATION')
  }

  const challenge = createTransferChallenge(
    user.id,
    payload,
    `Pay ₹${payload.amount.toLocaleString('en-IN')} to ${receiver}`,
  )
  writeAuditOnly(user, `OTP issued for transfer to ${receiver}`, 'Info', user.bankId)
  return ok(challenge, 'OTP sent to your registered mobile (demo: shown on screen).')
}

function writeAuditOnly(user: AuthUser, action: string, severity: string, bankId?: string) {
  updatePlatformState((draft) => {
    writeAudit(draft, user, action, severity, bankId)
  })
}

export function confirmTransferWithOtp(
  user: AuthUser,
  challengeId: string,
  otp: string,
): ApiResult<{ transfer: FundTransferRecord; debitTxn: TransactionRecord; creditTxn?: TransactionRecord }> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr
  const consumed = consumeTransferChallenge(user.id, challengeId, otp)
  if (!consumed.ok) return fail(consumed.message, 'OTP')
  const result = executeCustomerTransfer(user, consumed.payload)
  if (result.success) clearTransferChallenges(user.id)
  return result
}

export function disputeTransaction(
  user: AuthUser,
  transactionId: string,
  reason: string,
): ApiResult<ComplaintRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr
  const txn = getPlatformState().transactions.find((t) => t.id === transactionId)
  if (!txn || txn.customerId !== user.customerId) {
    return fail('Transaction not found in your history.', 'NOT_FOUND')
  }
  return createComplaint(user, {
    subject: `Dispute ${transactionId}`,
    category: 'Payments',
    priority: 'High',
    description: reason.trim() || `Customer disputed ${transactionId}`,
    linkedTransactionId: transactionId,
  })
}

export function updateCardControls(
  user: AuthUser,
  cardId: string,
  patch: { dailyLimit?: number; internationalEnabled?: boolean; pinSet?: boolean; status?: string },
): ApiResult<CardRecord> {
  const authErr = assertAuthenticated(user)
  if (authErr) return authErr
  let updated: CardRecord | undefined
  try {
    updatePlatformState((draft) => {
      const card = draft.cards.find((c) => c.id === cardId)
      if (!card) throw Object.assign(new Error('Card not found.'), { code: 'NOT_FOUND' })
      if (user.role === 'customer') {
        const scopeErr = assertCustomerScope(user, card.customerId)
        if (scopeErr) throw Object.assign(new Error(scopeErr.message), { code: scopeErr.errorCode })
      } else {
        const scopeErr = assertBankScope(user, card.bankId)
        if (scopeErr) throw Object.assign(new Error(scopeErr.message), { code: scopeErr.errorCode })
      }
      if (patch.dailyLimit != null) {
        const max = card.limit ?? patch.dailyLimit
        if (patch.dailyLimit < 1000 || patch.dailyLimit > max) {
          throw Object.assign(new Error(`Daily limit must be between ₹1,000 and ₹${max.toLocaleString('en-IN')}.`), {
            code: 'VALIDATION',
          })
        }
        card.dailyLimit = patch.dailyLimit
      }
      if (patch.internationalEnabled != null) card.internationalEnabled = patch.internationalEnabled
      if (patch.pinSet != null) card.pinSet = patch.pinSet
      if (patch.status) card.status = patch.status
      updated = { ...card }
      writeAudit(draft, user, `Updated card controls ${card.id}`, 'Info', card.bankId)
      pushNotification(draft, {
        title: `Card controls updated · ****${card.last4}`,
        category: 'Cards',
        audience: 'customer',
        customerId: card.customerId,
        href: '/customer/cards',
      })
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  if (!updated) return fail('Card not found.', 'NOT_FOUND')
  return ok(updated, 'Card controls saved.')
}

export function payLoanEmi(
  user: AuthUser,
  loanId: string,
  fromAccountId: string,
): ApiResult<{ loan: LoanRecord; debitTxn: TransactionRecord }> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr

  let result!: { loan: LoanRecord; debitTxn: TransactionRecord }
  try {
    updatePlatformState((draft) => {
      const loan = draft.loans.find((l) => l.id === loanId)
      if (!loan || loan.customerId !== user.customerId) {
        throw Object.assign(new Error('Loan not found.'), { code: 'NOT_FOUND' })
      }
      if (!['Approved', 'Disbursed', 'Active', 'Overdue'].includes(loan.status)) {
        throw Object.assign(new Error('EMI can only be paid after the loan is approved.'), {
          code: 'STATUS',
        })
      }
      if (!loan.scheduleActive) {
        loan.scheduleActive = true
        loan.outstanding = loan.outstanding ?? loan.amount
        loan.emi = loan.emi ?? Math.round(loan.amount / 36)
        if (!loan.nextEmiDue) {
          const due = new Date()
          due.setMonth(due.getMonth() + 1)
          loan.nextEmiDue = due.toISOString().slice(0, 10)
        }
      }
      const emi = loan.emi ?? 0
      if (emi <= 0) throw Object.assign(new Error('No EMI scheduled for this loan.'), { code: 'VALIDATION' })
      const from = draft.accounts.find((a) => a.id === fromAccountId)
      if (!from || from.customerId !== user.customerId) {
        throw Object.assign(new Error('Source account not found.'), { code: 'NOT_FOUND' })
      }
      if (from.status !== 'Active') {
        throw Object.assign(new Error('Account is not active.'), { code: 'ACCOUNT_STATUS' })
      }
      const debit = Math.min(emi, loan.outstanding ?? loan.amount)
      if (from.balance < debit) {
        throw Object.assign(new Error('Insufficient balance for EMI.'), { code: 'INSUFFICIENT_FUNDS' })
      }

      from.balance -= debit
      loan.outstanding = Math.max(0, (loan.outstanding ?? loan.amount) - debit)
      loan.emisPaid = (loan.emisPaid ?? 0) + 1
      {
        const due = new Date(loan.nextEmiDue ?? today())
        due.setMonth(due.getMonth() + 1)
        loan.nextEmiDue = due.toISOString().slice(0, 10)
      }
      if (loan.outstanding === 0) loan.status = 'Closed'
      else if (loan.status === 'Approved' || loan.status === 'Disbursed') loan.status = 'Active'

      const debitTxn: TransactionRecord = {
        id: nextId('TXN', draft.transactions.map((t) => t.id)),
        bankId: from.bankId,
        bankName: from.bankName,
        accountId: from.id,
        sourceAccount: from.maskedNumber,
        destinationAccount: `Loan ${loan.id}`,
        type: 'EMI Payment',
        amount: -debit,
        date: today(),
        status: 'Success',
        description: `EMI for ${loan.category} (${loan.id})`,
        customerId: from.customerId,
      }
      draft.transactions.unshift(debitTxn)
      writeAudit(draft, user, `Paid EMI ${loan.id}: ₹${debit}`, 'Info', loan.bankId)
      pushNotification(draft, {
        title: `EMI paid · ${loan.id}`,
        category: 'Loans',
        audience: 'customer',
        customerId: loan.customerId,
        href: '/customer/loans',
        message: `₹${debit.toLocaleString('en-IN')} paid. Outstanding ₹${(loan.outstanding ?? 0).toLocaleString('en-IN')}.`,
      })
      result = { loan: { ...loan }, debitTxn }
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  return ok(result, 'EMI payment successful.')
}

export function addComplaintMessage(
  user: AuthUser,
  complaintId: string,
  body: string,
): ApiResult<ComplaintRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer', 'manager', 'admin'])
  if (authErr) return authErr
  if (!body.trim()) return fail('Message cannot be empty.', 'VALIDATION')
  let updated: ComplaintRecord | undefined
  try {
    updatePlatformState((draft) => {
      const complaint = draft.complaints.find((c) => c.id === complaintId)
      if (!complaint) throw Object.assign(new Error('Complaint not found.'), { code: 'NOT_FOUND' })
      if (user.role === 'customer' && complaint.customerId !== user.customerId) {
        throw Object.assign(new Error('Forbidden.'), { code: 'FORBIDDEN' })
      }
      if (!complaint.messages) complaint.messages = []
      complaint.messages.push({
        id: nextId('MSG', complaint.messages.map((m) => m.id)),
        at: nowStamp(),
        author: user.name,
        role: user.role === 'customer' ? 'customer' : 'bank',
        body: body.trim(),
      })
      complaint.updated = relativeTime()
      if (user.role === 'customer' && complaint.status === 'Resolved') complaint.status = 'Open'
      updated = { ...complaint, messages: [...complaint.messages] }
      writeAudit(draft, user, `Message on ${complaint.id}`, 'Info', complaint.bankId)
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  if (!updated) return fail('Complaint not found.', 'NOT_FOUND')
  return ok(updated, 'Message added.')
}

export function getCustomerProfile(user: AuthUser): CustomerProfileRecord {
  const customerId = user.customerId ?? user.id
  const existing = getPlatformState().customerProfiles.find((p) => p.customerId === customerId)
  if (existing) return { ...existing }
  return {
    customerId,
    mobile: '',
    address: '',
    dob: '',
    hideBalances: false,
    alertSms: true,
    alertEmail: true,
    alertPush: true,
  }
}

export function updateCustomerProfile(
  user: AuthUser,
  patch: Partial<Omit<CustomerProfileRecord, 'customerId'>>,
): ApiResult<CustomerProfileRecord> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['customer'])
  if (authErr) return authErr
  const customerId = user.customerId ?? user.id
  let saved!: CustomerProfileRecord
  updatePlatformState((draft) => {
    const idx = draft.customerProfiles.findIndex((p) => p.customerId === customerId)
    const base =
      idx >= 0
        ? draft.customerProfiles[idx]
        : {
            customerId,
            mobile: '',
            address: '',
            dob: '',
            hideBalances: false,
            alertSms: true,
            alertEmail: true,
            alertPush: true,
          }
    saved = { ...base, ...patch, customerId }
    if (idx >= 0) draft.customerProfiles[idx] = saved
    else draft.customerProfiles.unshift(saved)
    writeAudit(draft, user, 'Updated customer profile', 'Info', user.bankId)
  })
  return ok(saved, 'Profile saved.')
}

export function getTransferLimitSnapshot(user: AuthUser) {
  const settings = getPlatformState().settings
  const spent = customerDailyTransferTotal(user.customerId, user.name)
  return {
    maxTransferLimit: settings.maxTransferLimit,
    dailyTransferLimit: settings.dailyTransferLimit,
    spentToday: spent,
    remainingToday: Math.max(0, settings.dailyTransferLimit - spent),
  }
}

export function getDashboardMetrics(user: AuthUser | null) {
  const scoped = getScopedSnapshot(user)
  const deposits = scoped.transactions
    .filter((t) => t.amount > 0 && t.status === 'Success')
    .reduce((s, t) => s + t.amount, 0)
  const withdrawals = scoped.transactions
    .filter((t) => t.amount < 0 && t.status === 'Success')
    .reduce((s, t) => s + Math.abs(t.amount), 0)
  const totalBalance = scoped.accounts.reduce((s, a) => s + a.balance, 0)
  const activeCustomers = scoped.users.filter(
    (u) => u.role.toLowerCase().includes('customer') && u.status === 'Active',
  ).length
  const activeLoans = scoped.loans.filter((l) =>
    ['Approved', 'Disbursed', 'Active', 'Overdue'].includes(l.status),
  ).length
  const pendingKyc = scoped.kycRequests.filter((k) => k.status === 'Pending').length

  return {
    totalBalance,
    activeCustomers,
    deposits,
    withdrawals,
    transactionCount: scoped.transactions.length,
    branchCount: scoped.branches.length,
    bankCount: scoped.banks.length,
    activeLoans,
    pendingKyc,
    openComplaints: scoped.complaints.filter((c) => c.status === 'Open' || c.status === 'In Progress')
      .length,
    accounts: scoped.accounts,
    recentTransactions: scoped.transactions.slice(0, 8),
    recentActivities: scoped.auditLogs.slice(0, 8).map((a) => ({
      id: a.id,
      title: a.action,
      time: a.time,
      color: '#0D4A42',
    })),
  }
}

export function findBranchLabel(branchId?: string) {
  if (!branchId) return ''
  return findBranchName(getPlatformState(), branchId)
}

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

/** Unified pending queue for the branch manager Approvals inbox. */
export function getManagerApprovalQueue(user: AuthUser | null): {
  items: ManagerApprovalItem[]
  counts: Record<ManagerApprovalKind | 'total', number>
} {
  const empty = {
    items: [] as ManagerApprovalItem[],
    counts: { kyc: 0, card: 0, loan: 0, transfer: 0, complaint: 0, total: 0 },
  }
  if (!user || user.role !== 'manager') return empty

  const scoped = getScopedSnapshot(user)
  const items: ManagerApprovalItem[] = []

  scoped.kycRequests
    .filter((k) => k.status === 'Pending' || k.status === 'Under Review')
    .forEach((k) => {
      items.push({
        id: k.id,
        kind: 'kyc',
        title: 'KYC verification',
        customer: k.customer,
        customerId: k.customerId,
        status: k.status,
        submittedOn: k.submittedOn,
        detail: k.document,
        priority: 'High',
      })
    })

  scoped.cards
    .filter((c) => c.status === 'Pending Approval' || c.status === 'Pending')
    .forEach((c) => {
      items.push({
        id: c.id,
        kind: 'card',
        title: `${c.type} card request`,
        customer: c.holder,
        customerId: c.customerId,
        status: c.status,
        submittedOn: c.expiry,
        detail: `${c.network} · ****${c.last4}`,
        priority: 'Medium',
      })
    })

  scoped.loans
    .filter((l) => ['Submitted', 'Under Review', 'Pending Documents'].includes(l.status))
    .forEach((l) => {
      items.push({
        id: l.id,
        kind: 'loan',
        title: l.category,
        customer: l.applicant,
        customerId: l.customerId,
        amount: l.amount,
        status: l.status,
        submittedOn: l.appliedOn,
        detail: `Rate ${l.interestRate}% · EMI ${l.emi ?? '—'}`,
        priority: l.amount >= (scoped.settings.loanApprovalLimit ?? 0) ? 'High' : 'Medium',
      })
    })

  scoped.fundTransfers
    .filter((f) => f.status === 'Pending Approval' || f.status === 'On Hold')
    .forEach((f) => {
      items.push({
        id: f.id,
        kind: 'transfer',
        title: 'High-value transfer',
        customer: f.sender,
        customerId: f.customerId,
        amount: f.amount,
        status: f.status,
        submittedOn: f.date,
        detail: `${f.mode} → ${f.receiver}`,
        priority: 'High',
      })
    })

  scoped.complaints
    .filter((c) => c.status === 'Open' || c.status === 'In Progress')
    .forEach((c) => {
      items.push({
        id: c.id,
        kind: 'complaint',
        title: c.subject,
        customer: c.customer,
        customerId: c.customerId,
        status: c.status,
        submittedOn: c.updated,
        detail: `${c.category}${c.linkedTransactionId ? ` · ${c.linkedTransactionId}` : ''}`,
        priority: (c.priority as ManagerApprovalItem['priority']) || 'Medium',
      })
    })

  items.sort((a, b) => {
    const rank = { High: 0, Medium: 1, Low: 2 }
    return rank[a.priority] - rank[b.priority]
  })

  const counts = {
    kyc: items.filter((i) => i.kind === 'kyc').length,
    card: items.filter((i) => i.kind === 'card').length,
    loan: items.filter((i) => i.kind === 'loan').length,
    transfer: items.filter((i) => i.kind === 'transfer').length,
    complaint: items.filter((i) => i.kind === 'complaint').length,
    total: items.length,
  }

  return { items, counts }
}

/* -------------------- Branch counter & day cash -------------------- */

function todayKey() {
  return today()
}

export function getOrOpenDayCashSession(user: AuthUser): ApiResult<DayCashSession> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['manager', 'admin'])
  if (authErr) return authErr
  const { bankId: scopedBankId, branchId: scopedBranchId } = scopeIds(user)
  if (user.role === 'manager' && (!scopedBankId || !scopedBranchId)) {
    return fail('Manager must be assigned to a bank branch.', 'SCOPE')
  }

  const bankId = scopedBankId ?? ''
  const branchId = scopedBranchId ?? ''
  const date = todayKey()
  let session!: DayCashSession

  updatePlatformState((draft) => {
    const existing = draft.dayCashSessions.find(
      (s) => s.bankId === bankId && s.branchId === branchId && s.date === date,
    )
    if (existing) {
      session = { ...existing }
      return
    }
    session = {
      id: nextId('CASH', draft.dayCashSessions.map((s) => s.id)),
      bankId,
      branchId,
      date,
      openingCash: 500000,
      counterDeposits: 0,
      counterWithdrawals: 0,
      status: 'Open',
      openedBy: user.name,
    }
    draft.dayCashSessions.unshift(session)
    writeAudit(draft, user, `Opened day cash ${session.id}`, 'Info', bankId)
  })

  return ok(session, 'Day cash session ready.')
}

export function setDayOpeningCash(
  user: AuthUser,
  openingCash: number,
): ApiResult<DayCashSession> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['manager'])
  if (authErr) return authErr
  if (openingCash < 0) return fail('Opening cash cannot be negative.', 'VALIDATION')

  const opened = getOrOpenDayCashSession(user)
  if (!opened.success) return opened

  let updated!: DayCashSession
  try {
    updatePlatformState((draft) => {
      const session = draft.dayCashSessions.find((s) => s.id === opened.data.id)
      if (!session) throw Object.assign(new Error('Session not found.'), { code: 'NOT_FOUND' })
      if (session.status !== 'Open') {
        throw Object.assign(new Error('Day is already closed.'), { code: 'STATUS' })
      }
      if (session.counterDeposits > 0 || session.counterWithdrawals > 0) {
        throw Object.assign(new Error('Opening cash can only change before counter activity.'), {
          code: 'STATUS',
        })
      }
      session.openingCash = openingCash
      updated = { ...session }
      writeAudit(draft, user, `Set opening cash ₹${openingCash}`, 'Info', session.bankId)
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  return ok(updated, 'Opening cash updated.')
}

export function postCounterTransaction(
  user: AuthUser,
  payload: {
    accountId: string
    type: 'Deposit' | 'Withdrawal'
    amount: number
    remarks?: string
  },
): ApiResult<{ slip: CounterSlip; txn: TransactionRecord; session: DayCashSession }> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['manager'])
  if (authErr) return authErr
  if (!payload.amount || payload.amount <= 0) return fail('Enter a valid amount.', 'VALIDATION')

  const day = getOrOpenDayCashSession(user)
  if (!day.success) return day
  if (day.data.status !== 'Open') return fail('Day cash is closed. Re-open tomorrow.', 'STATUS')

  let result!: { slip: CounterSlip; txn: TransactionRecord; session: DayCashSession }
  try {
    updatePlatformState((draft) => {
      const session = draft.dayCashSessions.find((s) => s.id === day.data.id)
      if (!session || session.status !== 'Open') {
        throw Object.assign(new Error('Day cash session is not open.'), { code: 'STATUS' })
      }

      const account = draft.accounts.find((a) => a.id === payload.accountId)
      if (!account) throw Object.assign(new Error('Account not found.'), { code: 'NOT_FOUND' })
      const { bankId: managerBankId, branchId: managerBranchId } = scopeIds(user)
      if (account.bankId !== managerBankId || account.branchId !== managerBranchId) {
        throw Object.assign(new Error('Account is outside your branch.'), { code: 'BRANCH_SCOPE' })
      }
      if (account.status !== 'Active') {
        throw Object.assign(new Error('Account is not active for counter operations.'), {
          code: 'ACCOUNT_STATUS',
        })
      }

      if (payload.type === 'Withdrawal') {
        if (account.balance < payload.amount) {
          throw Object.assign(new Error('Insufficient account balance.'), {
            code: 'INSUFFICIENT_FUNDS',
          })
        }
        const availableCash =
          session.openingCash + session.counterDeposits - session.counterWithdrawals
        if (availableCash < payload.amount) {
          throw Object.assign(new Error('Insufficient branch cash drawer.'), {
            code: 'CASH_SHORT',
          })
        }
        account.balance -= payload.amount
        session.counterWithdrawals += payload.amount
      } else {
        account.balance += payload.amount
        session.counterDeposits += payload.amount
      }

      const branch = draft.branches.find((b) => b.id === account.branchId)
      const bank = draft.banks.find((b) => b.id === account.bankId)
      const txnId = nextId('TXN', draft.transactions.map((t) => t.id))
      const slipId = nextId('SLIP', [
        ...draft.counterSlips.map((s) => s.id),
        ...draft.transactions.map((t) => t.id),
        txnId,
      ])
      const txn: TransactionRecord = {
        id: txnId,
        bankId: account.bankId,
        bankName: account.bankName,
        accountId: account.id,
        sourceAccount: payload.type === 'Deposit' ? 'Branch counter cash' : account.maskedNumber,
        destinationAccount: payload.type === 'Deposit' ? account.maskedNumber : 'Branch counter cash',
        type: payload.type === 'Deposit' ? 'Counter Deposit' : 'Counter Withdrawal',
        amount: payload.type === 'Deposit' ? payload.amount : -payload.amount,
        date: today(),
        status: 'Success',
        description:
          payload.remarks?.trim() ||
          `Counter ${payload.type.toLowerCase()} · slip ${slipId}`,
        customerId: account.customerId,
      }
      draft.transactions.unshift(txn)

      const slip: CounterSlip = {
        id: slipId,
        type: payload.type,
        amount: payload.amount,
        accountId: account.id,
        accountMasked: account.maskedNumber,
        accountType: account.type,
        customerId: account.customerId,
        customerName: account.customer,
        bankId: account.bankId,
        bankName: bank?.name ?? account.bankName,
        branchId: account.branchId,
        branchName: branch?.name ?? account.branch,
        branchCode: branch?.code,
        balanceAfter: account.balance,
        txnId,
        tellerName: user.name,
        createdAt: nowStamp(),
        remarks: payload.remarks?.trim() || undefined,
      }
      draft.counterSlips.unshift(slip)

      writeAudit(
        draft,
        user,
        `Counter ${payload.type} ${slip.id}: ₹${payload.amount} · ${account.id}`,
        'Info',
        account.bankId,
      )
      pushNotification(draft, {
        title: `Counter ${payload.type.toLowerCase()} · ${txnId}`,
        category: 'Transactions',
        audience: 'customer',
        customerId: account.customerId,
        href: '/customer/transactions',
        message: `${payload.type} of ₹${payload.amount.toLocaleString('en-IN')} at branch counter.`,
      })

      result = { slip, txn, session: { ...session } }
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }

  return ok(result, `${payload.type} posted. Slip ${result.slip.id} ready.`)
}

export function closeDayCash(
  user: AuthUser,
  notes?: string,
): ApiResult<DayCashSession> {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['manager'])
  if (authErr) return authErr

  const day = getOrOpenDayCashSession(user)
  if (!day.success) return day

  let updated!: DayCashSession
  try {
    updatePlatformState((draft) => {
      const session = draft.dayCashSessions.find((s) => s.id === day.data.id)
      if (!session) throw Object.assign(new Error('Session not found.'), { code: 'NOT_FOUND' })
      if (session.status === 'Closed') {
        throw Object.assign(new Error('Day is already closed.'), { code: 'STATUS' })
      }
      session.closingCash =
        session.openingCash + session.counterDeposits - session.counterWithdrawals
      session.status = 'Closed'
      session.closedBy = user.name
      session.closedAt = nowStamp()
      session.notes = notes?.trim() || session.notes
      updated = { ...session }
      writeAudit(
        draft,
        user,
        `Closed day cash ${session.id}: closing ₹${session.closingCash}`,
        'Warning',
        session.bankId,
      )
      pushNotification(draft, {
        title: `Day-end closed · ${session.date}`,
        category: 'Operations',
        audience: 'admin',
        bankId: session.bankId,
        href: '/admin/branches',
        message: `${user.name} closed cash for branch ${session.branchId}.`,
      })
    })
  } catch (e) {
    const err = e as Error & { code?: string }
    return fail(err.message, err.code ?? 'ERROR')
  }
  return ok(updated, 'Day cash closed.')
}

export function getDayCashSnapshot(user: AuthUser | null) {
  if (!user || user.role !== 'manager') {
    return {
      session: null as DayCashSession | null,
      expectedClosing: 0,
      slipsToday: [] as CounterSlip[],
    }
  }
  const { bankId, branchId } = scopeIds(user)
  if (!bankId || !branchId) {
    return {
      session: null as DayCashSession | null,
      expectedClosing: 0,
      slipsToday: [] as CounterSlip[],
    }
  }
  const date = todayKey()
  const scoped = getScopedSnapshot(user)
  const session =
    scoped.dayCashSessions.find(
      (s) => s.bankId === bankId && s.branchId === branchId && s.date === date,
    ) ?? null
  const expectedClosing = session
    ? session.openingCash + session.counterDeposits - session.counterWithdrawals
    : 0
  const slipsToday = scoped.counterSlips.filter((s) => s.createdAt.slice(0, 10) === date)

  return {
    session,
    expectedClosing,
    slipsToday,
  }
}

export function getBranchCustomer360(user: AuthUser, customerId: string) {
  const authErr = assertAuthenticated(user) ?? assertRole(user, ['manager', 'admin'])
  if (authErr) return authErr

  const state = getPlatformState()
  const profileUser = state.users.find((u) => u.id === customerId)
  if (!profileUser) {
    return fail('Customer not found.', 'NOT_FOUND')
  }
  if (user.role === 'manager') {
    const { bankId, branchId } = scopeIds(user)
    if (profileUser.bankId !== bankId || profileUser.branchId !== branchId) {
      return fail('Customer is outside your branch.', 'CUSTOMER_SCOPE')
    }
  }

  const linkedAccounts = accountsForPlatformCustomer(state, profileUser)
  const linkedCustomerIds = new Set([
    customerId,
    ...linkedAccounts.map((a) => a.customerId),
  ])

  return ok({
    user: profileUser,
    accounts: linkedAccounts,
    kyc: state.kycRequests.filter((k) => linkedCustomerIds.has(k.customerId)),
    cards: state.cards.filter((c) => linkedCustomerIds.has(c.customerId)),
    loans: state.loans.filter((l) => linkedCustomerIds.has(l.customerId)),
    tickets: state.complaints.filter((c) => linkedCustomerIds.has(c.customerId)),
    recentTxns: state.transactions
      .filter((t) => Boolean(t.customerId) && linkedCustomerIds.has(t.customerId!))
      .slice(0, 12),
  })
}

