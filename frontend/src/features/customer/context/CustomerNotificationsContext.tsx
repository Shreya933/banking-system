import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { markAllNotificationsRead, markNotificationRead } from '@/services/platformApi'
import type { NotificationRecord } from '@/types'

interface CustomerNotificationsContextValue {
  items: NotificationRecord[]
  unreadCount: number
  markRead: (id: string) => void
  markAllRead: () => void
}

const CustomerNotificationsContext = createContext<CustomerNotificationsContextValue | null>(null)

export function CustomerNotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { data } = usePlatform()

  const items = useMemo(
    () =>
      data.notifications.filter(
        (item) => item.audience === 'customer' || item.audience === 'all',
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
    markAllNotificationsRead(user, 'customer')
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
    <CustomerNotificationsContext.Provider value={value}>
      {children}
    </CustomerNotificationsContext.Provider>
  )
}

export function useCustomerNotifications() {
  const ctx = useContext(CustomerNotificationsContext)
  if (!ctx) {
    throw new Error('useCustomerNotifications must be used within CustomerNotificationsProvider')
  }
  return ctx
}
