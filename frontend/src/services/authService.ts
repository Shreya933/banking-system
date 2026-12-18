import { ROLE_HOME } from '@/features/auth/data/demoAccounts'
import { apiRequest, getAccessToken, setAccessToken } from '@/services/apiClient'
import type { AuthUser, UserRole } from '@/types'

const STORAGE_KEY = 'novabank_auth_user'
const AVATAR_OVERRIDES_KEY = 'cbms_avatar_overrides'
const ACTIVITY_KEY = 'cbms_last_activity_at'

export function touchSessionActivity() {
  localStorage.setItem(ACTIVITY_KEY, String(Date.now()))
}

export function getLastActivityAt() {
  const raw = localStorage.getItem(ACTIVITY_KEY)
  const n = raw ? Number(raw) : Date.now()
  return Number.isFinite(n) ? n : Date.now()
}

export function clearSessionActivity() {
  localStorage.removeItem(ACTIVITY_KEY)
}

/** Password changes will move to a dedicated API; blocked until then. */
export async function changePassword(
  _email: string,
  _currentPassword: string,
  _nextPassword: string,
): Promise<void> {
  throw new Error('Password change will be available once the security API endpoint is enabled.')
}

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
  status?: 'Active' | 'Inactive' | 'Pending' | 'Suspended'
  customerId?: string
}

type ApiAuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
  status: string
  bankId?: string
  branchId?: string
  customerId?: string
  phone?: string
  avatarUrl?: string
  bankName?: string
  bankCode?: string
  branchName?: string
  branchCode?: string
}

function initialsFor(name: string) {
  return (
    name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'CB'
  )
}

function readAvatarOverrides(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(AVATAR_OVERRIDES_KEY) || '{}') as Record<string, string>
  } catch {
    return {}
  }
}

function writeAvatarOverrides(map: Record<string, string>) {
  localStorage.setItem(AVATAR_OVERRIDES_KEY, JSON.stringify(map))
}

function toAuthUser(apiUser: ApiAuthUser): AuthUser {
  const overrides = readAvatarOverrides()
  return {
    id: apiUser.id,
    name: apiUser.name,
    email: apiUser.email,
    role: apiUser.role,
    avatarInitials: initialsFor(apiUser.name),
    avatarUrl: overrides[apiUser.id] ?? apiUser.avatarUrl,
    bankId: apiUser.bankId,
    branchId: apiUser.branchId,
    customerId: apiUser.customerId,
    bankName: apiUser.bankName,
    bankCode: apiUser.bankCode,
    branchName: apiUser.branchName,
    branchCode: apiUser.branchCode,
  }
}

function persistUser(user: AuthUser | null) {
  if (!user) localStorage.removeItem(STORAGE_KEY)
  else localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    if (!getAccessToken()) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

export function getHomeForRole(role: UserRole) {
  return ROLE_HOME[role]
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const data = await apiRequest<{ token: string; user: ApiAuthUser }>('/api/auth/login', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  })
  setAccessToken(data.token)
  const user = toAuthUser(data.user)
  persistUser(user)
  return user
}

export async function registerUser(
  payload: Omit<RegisteredUser, 'id'> & { role: UserRole },
): Promise<AuthUser> {
  if (payload.role !== 'customer') {
    throw new Error('Only customers can self-register. Managers are provisioned by admin.')
  }
  if (!payload.bankId) throw new Error('Select a bank to register.')

  const data = await apiRequest<{ token: string; user: ApiAuthUser }>('/api/auth/register', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      phone: payload.mobile,
      bankId: payload.bankId,
      branchId: payload.branchId,
    }),
  })
  setAccessToken(data.token)
  const user = toAuthUser(data.user)
  persistUser(user)
  return user
}

export function logout() {
  setAccessToken(null)
  persistUser(null)
}

export function updateUserAvatar(userId: string, dataUrl: string | null): AuthUser | null {
  const current = getStoredUser()
  if (!current || current.id !== userId) return null
  const map = readAvatarOverrides()
  if (dataUrl) map[userId] = dataUrl
  else delete map[userId]
  writeAvatarOverrides(map)
  const next: AuthUser = { ...current, avatarUrl: dataUrl ?? undefined }
  persistUser(next)
  return next
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Choose an image file (JPG, PNG, WebP, or GIF).'))
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      reject(new Error('Image must be 2 MB or smaller.'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read that file.'))
    reader.readAsDataURL(file)
  })
}
