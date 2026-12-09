import { DEMO_ACCOUNTS, ROLE_HOME } from '@/features/auth/data/demoAccounts'
import type { AuthUser, UserRole } from '@/types'

const STORAGE_KEY = 'novabank_auth_user'
const REGISTERED_KEY = 'novabank_registered_users'

export interface RegisteredUser {
  id: string
  name: string
  email: string
  mobile: string
  dateOfBirth?: string
  address?: string
  password: string
  bankId?: string
  branchId?: string
  role: UserRole
}

/** @deprecated Use RegisteredUser — kept for existing AuthContext imports */
export type RegisteredCustomer = RegisteredUser

function readRegistered(): RegisteredUser[] {
  try {
    const raw = localStorage.getItem(REGISTERED_KEY)
    const parsed = raw ? (JSON.parse(raw) as Array<RegisteredUser & { role?: UserRole }>) : []
    return parsed.map((user) => ({
      ...user,
      role: user.role ?? 'customer',
    }))
  } catch {
    return []
  }
}

function writeRegistered(users: RegisteredUser[]) {
  localStorage.setItem(REGISTERED_KEY, JSON.stringify(users))
}

function toAuthUser(record: RegisteredUser): AuthUser {
  const initials = record.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    avatarInitials: initials || 'CB',
    bankId: record.bankId,
    branchId: record.branchId,
    customerId: record.role === 'customer' ? record.id : undefined,
  }
}

export function login(email: string, password: string): AuthUser {
  const normalized = email.trim().toLowerCase()
  const demo = DEMO_ACCOUNTS.find(
    (a) => a.email.toLowerCase() === normalized && a.password === password,
  )
  if (demo) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demo.user))
    return demo.user
  }

  const registered = readRegistered().find(
    (u) => u.email.toLowerCase() === normalized && u.password === password,
  )
  if (registered) {
    const user = toAuthUser(registered)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    return user
  }

  throw new Error('Invalid email or password. Please try again.')
}

export function registerUser(
  payload: Omit<RegisteredUser, 'id'> & { role: UserRole },
): AuthUser {
  const email = payload.email.trim().toLowerCase()
  if (DEMO_ACCOUNTS.some((a) => a.email.toLowerCase() === email)) {
    throw new Error('An account with this email already exists.')
  }
  const existing = readRegistered()
  if (existing.some((u) => u.email.toLowerCase() === email)) {
    throw new Error('An account with this email already exists.')
  }

  const prefix =
    payload.role === 'admin' ? 'ADM' : payload.role === 'manager' ? 'MGR' : 'CUS'

  const userRecord: RegisteredUser = {
    ...payload,
    id: `${prefix}-${Date.now()}`,
    email,
    role: payload.role,
  }
  writeRegistered([...existing, userRecord])

  const user = toAuthUser(userRecord)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  return user
}

export function registerCustomer(
  payload: Omit<RegisteredUser, 'id' | 'role'> & { role?: UserRole },
): AuthUser {
  return registerUser({ ...payload, role: payload.role ?? 'customer' })
}

export function logout() {
  localStorage.removeItem(STORAGE_KEY)
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export function getHomeForRole(role: UserRole): string {
  return ROLE_HOME[role]
}
