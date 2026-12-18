import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AuthUser, UserRole } from '@/types'
import {
  getStoredUser,
  login as loginService,
  logout as logoutService,
  readFileAsDataUrl,
  registerUser,
  updateUserAvatar,
  type RegisteredUser,
} from '@/services/authService'

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  register: (payload: Omit<RegisteredUser, 'id'> & { role: UserRole }) => Promise<AuthUser>
  logout: () => void
  uploadAvatar: (file: File) => Promise<AuthUser>
  removeAvatar: () => AuthUser | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser())

  const login = useCallback(async (email: string, password: string) => {
    const next = await loginService(email, password)
    setUser(next)
    return next
  }, [])

  const register = useCallback(async (payload: Omit<RegisteredUser, 'id'> & { role: UserRole }) => {
    const next = await registerUser(payload)
    setUser(next)
    return next
  }, [])

  const logout = useCallback(() => {
    logoutService()
    setUser(null)
  }, [])

  const uploadAvatar = useCallback(async (file: File) => {
    const current = getStoredUser()
    if (!current) throw new Error('Sign in to update your photo.')
    const dataUrl = await readFileAsDataUrl(file)
    const next = updateUserAvatar(current.id, dataUrl)
    if (!next) throw new Error('Could not save photo.')
    setUser(next)
    return next
  }, [])

  const removeAvatar = useCallback(() => {
    const current = getStoredUser()
    if (!current) return null
    const next = updateUserAvatar(current.id, null)
    setUser(next)
    return next
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      uploadAvatar,
      removeAvatar,
    }),
    [user, login, register, logout, uploadAvatar, removeAvatar],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
