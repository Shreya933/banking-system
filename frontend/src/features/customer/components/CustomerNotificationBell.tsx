import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { NotificationDetailModal } from '@/components/common/NotificationDetailModal'
import { useCustomerNotifications } from '@/features/customer/context/CustomerNotificationsContext'
import type { NotificationRecord } from '@/types'
import { classNames } from '@/utils/format'

const categoryTone: Record<string, string> = {
  Operations: 'bg-admin-secondary-container text-admin-on-secondary-container',
  Security: 'bg-red-100 text-admin-error',
  KYC: 'bg-amber-100 text-amber-900',
  Support: 'bg-admin-positive text-admin-on-positive',
  Loans: 'bg-amber-100 text-amber-900',
  Customers: 'bg-deep-teal/10 text-deep-teal',
  Transactions: 'bg-admin-surface-highest text-admin-on-surface-variant',
}

interface CustomerNotificationBellProps {
  className?: string
}

export function CustomerNotificationBell({ className = '' }: CustomerNotificationBellProps) {
  const { items, unreadCount, markRead, markAllRead } = useCustomerNotifications()
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<NotificationRecord | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !selected) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [selected])

  const openDetail = (item: NotificationRecord) => {
    markRead(item.id)
    setOpen(false)
    setSelected({ ...item, read: true })
  }

  return (
    <>
      <div ref={rootRef} className={classNames('relative', className)}>
        <button
          type="button"
          aria-label="Notifications"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-admin-outline-variant bg-admin-surface-lowest text-admin-on-surface transition-colors duration-150 hover:bg-admin-surface-low"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 ? (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-admin-error px-1 text-[11px] font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          ) : null}
        </button>

        {open ? (
          <div className="absolute top-[3.25rem] right-0 z-50 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-admin-outline-variant bg-admin-surface-lowest shadow-[0_24px_60px_rgba(15,104,102,0.16)]">
            <div className="flex items-center justify-between border-b border-admin-outline-variant bg-deep-teal px-4 py-3 text-white">
              <div>
                <p className="text-sm font-bold">Notifications</p>
                <p className="text-xs text-white/80">
                  {unreadCount === 0 ? 'You are all caught up' : `${unreadCount} unread alerts`}
                </p>
              </div>
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-electric-lime transition hover:bg-white/10"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-admin-on-surface-variant">
                  No notifications yet.
                </p>
              ) : (
                items.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openDetail(item)}
                    className={classNames(
                      'flex w-full flex-col gap-1 border-b border-admin-outline-variant px-4 py-3 text-left transition-colors hover:bg-admin-surface-low',
                      item.read ? 'bg-admin-surface-lowest' : 'bg-admin-secondary-container/40',
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-admin-on-surface">{item.title}</p>
                      <span
                        className={classNames(
                          'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                          categoryTone[item.category] ??
                            'bg-admin-surface-highest text-admin-on-surface-variant',
                        )}
                      >
                        {item.category}
                      </span>
                    </div>
                    {item.message ? (
                      <p className="line-clamp-2 text-xs leading-5 text-admin-on-surface-variant">
                        {item.message}
                      </p>
                    ) : null}
                    <p className="text-[11px] text-admin-on-surface-variant">{item.time}</p>
                  </button>
                ))
              )}
            </div>

            <div className="border-t border-admin-outline-variant bg-admin-surface-low px-4 py-3">
              <Link
                to="/customer/support"
                onClick={() => setOpen(false)}
                className="block text-center text-sm font-semibold text-deep-teal transition hover:text-forest-green"
              >
                Go to Support
              </Link>
            </div>
          </div>
        ) : null}
      </div>

      <NotificationDetailModal item={selected} onClose={() => setSelected(null)} />
    </>
  )
}
