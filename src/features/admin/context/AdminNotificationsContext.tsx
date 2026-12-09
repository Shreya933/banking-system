import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { notifications as seed } from '@/features/admin/data/moduleData'
import type { NotificationRecord } from '@/types'

interface AdminNotificationsContextValue {
  items: NotificationRecord[]
  unreadCount: number
  markRead: (id: string) => void
  markAllRead: () => void
}

const AdminNotificationsContext = createContext<AdminNotificationsContextValue | null>(null)

function adminSeed() {
  return seed
    .filter((item) => item.audience === 'admin' || item.audience === 'all')
    .map((item) => ({ ...item }))
}

export function AdminNotificationsProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<NotificationRecord[]>(adminSeed)

  const markRead = useCallback((id: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, read: true } : item)))
  }, [])

  const markAllRead = useCallback(() => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })))
  }, [])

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
