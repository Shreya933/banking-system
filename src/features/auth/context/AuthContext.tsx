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
  registerUser,
  type RegisteredUser,
} from '@/services/authService'

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  login: (email: string, password: string) => AuthUser
  register: (payload: Omit<RegisteredUser, 'id'> & { role: UserRole }) => AuthUser
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser())

  const login = useCallback((email: string, password: string) => {
    const next = loginService(email, password)
    setUser(next)
    return next
  }, [])

  const register = useCallback((payload: Omit<RegisteredUser, 'id'> & { role: UserRole }) => {
    const next = registerUser(payload)
    setUser(next)
    return next
  }, [])

  const logout = useCallback(() => {
    logoutService()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }),
    [user, login, register, logout],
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
