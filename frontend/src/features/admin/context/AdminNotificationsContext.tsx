import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { markAllNotificationsRead, markNotificationRead } from '@/services/platformApi'
import type { NotificationRecord } from '@/types'

interface AdminNotificationsContextValue {
  items: NotificationRecord[]
  unreadCount: number
  markRead: (id: string) => void
  markAllRead: () => void
}

const AdminNotificationsContext = createContext<AdminNotificationsContextValue | null>(null)

export function AdminNotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { data } = usePlatform()

  const items = useMemo(
    () => data.notifications.filter((item) => item.audience === 'admin' || item.audience === 'all'),
    [data.notifications],
  )

  const markRead = useCallback(
    (id: string) => {
      if (!user) return
      markNotificationRead(user, id, true)
    },
    [user],
  )

  const markAllRead = useCallback(() => {
    if (!user) return
    markAllNotificationsRead(user, 'admin')
  }, [user])

  const value = useMemo(
    () => ({
      items,
      unreadCount: items.filter((item) => !item.read).length,
      markRead,
      markAllRead,
    }),
    [items, markRead, markAllRead],
  )

  return (
    <AdminNotificationsContext.Provider value={value}>{children}</AdminNotificationsContext.Provider>
  )
}

export function useAdminNotifications() {
  const ctx = useContext(AdminNotificationsContext)
  if (!ctx) {
    throw new Error('useAdminNotifications must be used within AdminNotificationsProvider')
  }
  return ctx
}
