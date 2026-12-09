import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAdminNotifications } from '@/features/admin/context/AdminNotificationsContext'
import { classNames } from '@/utils/format'

const categoryTone: Record<string, string> = {
  Operations: 'bg-teal-100 text-teal-700',
  Security: 'bg-rose-100 text-rose-700',
  KYC: 'bg-amber-100 text-amber-800',
  Support: 'bg-pink-100 text-pink-700',
  Loans: 'bg-orange-100 text-orange-700',
  Customers: 'bg-blue-100 text-blue-700',
  Transactions: 'bg-cyan-100 text-cyan-700',
}

interface NotificationBellProps {
  className?: string
}

export function NotificationBell({ className = '' }: NotificationBellProps) {
  const { items, unreadCount, markRead, markAllRead } = useAdminNotifications()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div ref={rootRef} className={classNames('relative', className)}>
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8EEF7] bg-white text-[#142544] shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-blue-600"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 ? (
          <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[11px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute top-[3.25rem] right-0 z-50 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#E8EEF7] bg-white shadow-[0_24px_60px_rgba(20,37,68,0.18)]">
          <div className="flex items-center justify-between border-b border-[#E8EEF7] bg-gradient-to-r from-blue-50 to-white px-4 py-3">
            <div>
              <p className="text-sm font-bold text-[#142544]">Notifications</p>
              <p className="text-xs text-[#64748B]">
                {unreadCount === 0 ? 'You are all caught up' : `${unreadCount} unread alerts`}
              </p>
            </div>
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all
            </button>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {items.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  markRead(item.id)
                  setOpen(false)
                  if (item.href) navigate(item.href)
                }}
                className={classNames(
                  'flex w-full flex-col gap-1 border-b border-[#F1F5F9] px-4 py-3 text-left transition hover:bg-[#F8FBFF]',
                  item.read ? 'bg-white' : 'bg-blue-50/60',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-[#142544]">{item.title}</p>
                  <span
                    className={classNames(
                      'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                      categoryTone[item.category] ?? 'bg-slate-100 text-slate-600',
                    )}
                  >
                    {item.category}
                  </span>
                </div>
                {item.message ? (
                  <p className="text-xs leading-5 text-[#64748B]">{item.message}</p>
                ) : null}
                <p className="text-[11px] text-[#94A3B8]">{item.time}</p>
              </button>
            ))}
          </div>

          <div className="border-t border-[#E8EEF7] bg-[#F8FAFC] px-4 py-3">
            <Link
              to="/admin/notifications"
              onClick={() => setOpen(false)}
              className="block text-center text-sm font-semibold text-blue-600 transition hover:text-blue-700"
            >
              View all notifications
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  )
}
