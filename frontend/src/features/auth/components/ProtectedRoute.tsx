import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { UserRole } from '@/types'
import { useAuth } from '@/features/auth/context/AuthContext'
import { getHomeForRole } from '@/services/authService'

interface ProtectedRouteProps {
  allowedRoles: UserRole[]
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getHomeForRole(user.role)} replace />
  }

  return <Outlet />
}
