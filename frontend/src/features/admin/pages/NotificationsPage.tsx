import { useMemo, useState } from 'react'
import { Bell, BellRing, CheckCheck, MailOpen } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { NotificationDetailModal } from '@/components/common/NotificationDetailModal'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { useAdminNotifications } from '@/features/admin/context/AdminNotificationsContext'
import type { NotificationRecord } from '@/types'

const theme = MODULE_THEMES.notifications

export function NotificationsPage() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'All' | 'Unread' | 'Read'>('All')
  const [selected, setSelected] = useState<NotificationRecord | null>(null)
  const { items, unreadCount, markRead, markAllRead } = useAdminNotifications()

  const rows = useMemo(
    () =>
      items.filter((item) => {
        const matchesSearch = `${item.title} ${item.category} ${item.message ?? ''}`
          .toLowerCase()
          .includes(search.toLowerCase())
        const matchesFilter =
          filter === 'All' || (filter === 'Unread' ? !item.read : item.read)
        return matchesSearch && matchesFilter
      }),
    [items, search, filter],
  )

  const categories = new Set(items.map((i) => i.category)).size

  const openDetail = (item: NotificationRecord) => {
    markRead(item.id)
    setSelected({ ...item, read: true })
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Notifications"
        subtitle="System and bank operational alerts for platform administrators."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
        actions={
          <PrimaryActionButton
            toneClassName={`${theme.button}`}
            onClick={markAllRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck className="h-4 w-4" />
            Mark all read
          </PrimaryActionButton>
        }
      />

      <ModuleStatCards
        stats={[
          { label: 'Total', value: items.length, hint: 'Admin alerts', tone: 'blue', icon: <Bell className="h-5 w-5" /> },
          { label: 'Unread', value: unreadCount, hint: 'Needs attention', tone: 'amber', icon: <BellRing className="h-5 w-5" /> },
          { label: 'Read', value: items.length - unreadCount, hint: 'Acknowledged', tone: 'emerald', icon: <MailOpen className="h-5 w-5" /> },
          { label: 'Categories', value: categories, hint: 'Alert types', tone: 'violet', icon: <Bell className="h-5 w-5" /> },
        ]}
      />

      <ModuleCard>
        <ModuleToolbar
          search={search}
          onSearchChange={setSearch}
          placeholder="Search notifications"
          filters={
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as 'All' | 'Unread' | 'Read')}
              className="h-[42px] rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-4 py-2.5 text-sm"
            >
              <option>All</option>
              <option>Unread</option>
              <option>Read</option>
            </select>
          }
        />
        <div className="space-y-3">
          {rows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#Dbe4f3] bg-[#F8FBFF] px-4 py-10 text-center text-sm text-[#94A3B8]">
              No notifications found.
            </div>
          ) : null}
          {rows.map((item) => (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => openDetail(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openDetail(item)
                }
              }}
              className={`flex w-full cursor-pointer items-start justify-between gap-4 rounded-2xl border border-l-4 px-4 py-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                item.read
                  ? 'border-admin-outline-variant border-l-slate-300 bg-white'
                  : 'border-blue-100 border-l-blue-500 bg-gradient-to-r from-blue-50 to-white'
              }`}
            >
              <div>
                <p className={`text-admin-on-surface ${item.read ? 'font-medium' : 'font-semibold'}`}>
                  {item.title}
                </p>
                {item.message ? (
                  <p className="mt-1 line-clamp-2 text-sm text-admin-on-surface-variant">
                    {item.message}
                  </p>
                ) : null}
                <p className="mt-1 text-xs text-[#94A3B8]">{item.time}</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    openDetail(item)
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  View details
                </button>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <StatusBadge label={item.category} tone="info" />
                <StatusBadge
                  label={item.read ? 'Read' : 'Unread'}
                  tone={item.read ? 'neutral' : 'warning'}
                />
              </div>
            </div>
          ))}
        </div>
      </ModuleCard>

      <NotificationDetailModal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
