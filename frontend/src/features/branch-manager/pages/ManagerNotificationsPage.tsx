import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { NotificationDetailModal } from '@/components/common/NotificationDetailModal'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useManagerNotifications } from '@/features/branch-manager/context/ManagerNotificationsContext'
import type { NotificationRecord } from '@/types'
import { classNames } from '@/utils/format'

export function ManagerNotificationsPage() {
  const { items, markRead, markAllRead } = useManagerNotifications()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<NotificationRecord | null>(null)

  const rows = useMemo(
    () =>
      items.filter((item) =>
        `${item.title} ${item.category} ${item.message ?? ''}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [items, search],
  )

  const openDetail = (item: NotificationRecord) => {
    markRead(item.id)
    setSelected({ ...item, read: true })
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Notifications"
        subtitle="Branch alerts, KYC, loans and customer activity."
        actions={
          <PrimaryActionButton
            toneClassName="border border-admin-outline-variant bg-admin-surface-lowest text-admin-on-surface hover:bg-admin-surface-low shadow-none"
            onClick={markAllRead}
          >
            Mark all read
          </PrimaryActionButton>
        }
      />

      <ModuleCard>
        <ModuleToolbar
          search={search}
          onSearchChange={setSearch}
          placeholder="Search notifications"
        />
        <div className="space-y-3">
          {rows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-admin-outline-variant px-4 py-10 text-center text-sm text-admin-on-surface-variant">
              No notifications found.
            </div>
          ) : null}
          {rows.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openDetail(item)}
              className={classNames(
                'flex w-full items-start justify-between gap-4 rounded-2xl border px-4 py-4 text-left transition',
                item.read
                  ? 'border-admin-outline-variant bg-admin-surface-lowest'
                  : 'border-deep-teal/20 bg-admin-secondary-container/40',
              )}
            >
              <div>
                <p className="font-semibold text-admin-on-surface">{item.title}</p>
                {item.message ? (
                  <p className="mt-1 line-clamp-2 text-sm text-admin-on-surface-variant">
                    {item.message}
                  </p>
                ) : null}
                <p className="mt-1 text-xs text-admin-on-surface-variant">{item.time}</p>
                <span className="mt-2 inline-block text-xs font-semibold text-deep-teal">
                  View details
                </span>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <StatusBadge label={item.category} tone="info" />
                <StatusBadge
                  label={item.read ? 'Read' : 'Unread'}
                  tone={item.read ? 'neutral' : 'warning'}
                />
              </div>
            </button>
          ))}
        </div>
      </ModuleCard>

      <NotificationDetailModal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
