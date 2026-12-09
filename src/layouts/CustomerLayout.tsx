import { RoleShell } from '@/components/common/RoleShell'
import { customerSidebarNav } from '@/features/customer/config/sidebarNav'
import { useAuth } from '@/features/auth/context/AuthContext'

export function CustomerLayout() {
  const { user } = useAuth()

  return (
    <RoleShell
      title="Customer"
      subtitle="Active"
      initials={user?.avatarInitials ?? 'CU'}
      navItems={customerSidebarNav}
      mobileLabel="Customer Portal"
    />
  )
}
