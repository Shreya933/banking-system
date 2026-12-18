import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, ExternalLink, X } from 'lucide-react'
import type { NotificationRecord } from '@/types'
import { StatusBadge } from '@/components/common/StatusBadge'

interface NotificationDetailModalProps {
  item: NotificationRecord | null
  onClose: () => void
}

export function NotificationDetailModal({ item, onClose }: NotificationDetailModalProps) {
  const navigate = useNavigate()

  useEffect(() => {
    if (!item) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [item, onClose])

  if (!item) return null

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="presentation">
      <button
        type="button"
        aria-label="Close notification details"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`notification-detail-${item.id}`}
        className="relative z-[81] w-full max-w-md overflow-hidden rounded-2xl border border-admin-outline-variant bg-admin-surface-lowest shadow-[0_24px_60px_rgba(15,104,102,0.22)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-admin-outline-variant bg-deep-teal px-5 py-4 text-white">
          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
              <Bell className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white/75">Notification</p>
              <h2
                id={`notification-detail-${item.id}`}
                className="mt-0.5 text-base font-bold leading-snug"
              >
                {item.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label={item.category} tone="info" />
            <StatusBadge
              label={item.read ? 'Read' : 'Unread'}
              tone={item.read ? 'neutral' : 'warning'}
            />
          </div>

          {item.message ? (
            <p className="text-sm leading-6 text-admin-on-surface">{item.message}</p>
          ) : (
            <p className="text-sm text-admin-on-surface-variant">No additional message.</p>
          )}

          <dl className="grid gap-3 rounded-xl border border-admin-outline-variant bg-admin-surface-low/60 px-4 py-3 text-sm">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-admin-on-surface-variant">Time</dt>
              <dd className="text-right font-medium text-admin-on-surface">{item.time}</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-admin-on-surface-variant">Reference</dt>
              <dd className="text-right font-mono text-xs font-medium text-admin-on-surface">
                {item.id}
              </dd>
            </div>
            {item.bankId ? (
              <div className="flex items-start justify-between gap-3">
                <dt className="text-admin-on-surface-variant">Bank</dt>
                <dd className="text-right font-medium text-admin-on-surface">{item.bankId}</dd>
              </div>
            ) : null}
            {item.branchId ? (
              <div className="flex items-start justify-between gap-3">
                <dt className="text-admin-on-surface-variant">Branch</dt>
                <dd className="text-right font-medium text-admin-on-surface">{item.branchId}</dd>
              </div>
            ) : null}
          </dl>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-admin-outline-variant bg-admin-surface-low px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3.5 py-2 text-sm font-semibold text-admin-on-surface transition hover:bg-admin-surface-bright"
          >
            Close
          </button>
          {item.href ? (
            <button
              type="button"
              onClick={() => {
                onClose()
                navigate(item.href!)
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-deep-teal px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-forest-green"
            >
              Open related
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
