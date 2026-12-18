import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { markAllNotificationsRead, markNotificationRead } from '@/services/platformApi'
import type { NotificationRecord } from '@/types'

interface ManagerNotificationsContextValue {
  items: NotificationRecord[]
  unreadCount: number
  markRead: (id: string) => void
  markAllRead: () => void
}

const ManagerNotificationsContext = createContext<ManagerNotificationsContextValue | null>(null)

export function ManagerNotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { data } = usePlatform()

  const items = useMemo(
    () =>
      data.notifications.filter(
        (item) => item.audience === 'manager' || item.audience === 'all',
      ),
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
    markAllNotificationsRead(user, 'manager')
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
    <ManagerNotificationsContext.Provider value={value}>
      {children}
    </ManagerNotificationsContext.Provider>
  )
}

export function useManagerNotifications() {
  const ctx = useContext(ManagerNotificationsContext)
  if (!ctx) {
    throw new Error('useManagerNotifications must be used within ManagerNotificationsProvider')
  }
  return ctx
}
