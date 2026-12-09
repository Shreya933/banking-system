import { RoleShell } from '@/components/common/RoleShell'
import { managerSidebarNav } from '@/features/branch-manager/config/sidebarNav'
import { useAuth } from '@/features/auth/context/AuthContext'

export function ManagerLayout() {
  const { user } = useAuth()

  return (
    <RoleShell
      title="Branch Manager"
      subtitle="Online"
      initials={user?.avatarInitials ?? 'BM'}
      navItems={managerSidebarNav}
      mobileLabel="Branch Manager"
    />
  )
}
