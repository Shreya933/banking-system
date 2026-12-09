import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { useAuth } from '@/features/auth/context/AuthContext'
import { notifications as seed } from '@/services/mockDataService'

export function ManagerNotificationsPage() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [items, setItems] = useState(
    seed.filter(
      (item) =>
        (item.audience === 'manager' || item.audience === 'all') &&
        (!item.bankId || item.bankId === user?.bankId) &&
        (!item.branchId || item.branchId === user?.branchId),
    ),
  )

  const rows = useMemo(
    () =>
      items.filter((item) =>
        `${item.title} ${item.category}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [items, search],
  )

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Branch alerts, KYC, loans and customer activity."
        actions={
          <button
            type="button"
            className="rounded-xl border border-[#E8EEF7] bg-white px-4 py-2.5 text-sm font-semibold"
            onClick={() => setItems((prev) => prev.map((item) => ({ ...item, read: true })))}
          >
            Mark all read
          </button>
        }
      />
      <ModuleCard>
        <ModuleToolbar search={search} onSearchChange={setSearch} placeholder="Search notifications" />
        <div className="space-y-3">
          {rows.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setItems((prev) =>
                  prev.map((row) => (row.id === item.id ? { ...row, read: true } : row)),
                )
              }
              className={`flex w-full items-start justify-between gap-4 rounded-2xl border px-4 py-4 text-left ${
                item.read ? 'border-[#E8EEF7] bg-white' : 'border-[#D6E8FF] bg-[#F5F9FF]'
              }`}
            >
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="mt-1 text-xs text-[#94A3B8]">{item.time}</p>
              </div>
              <StatusBadge
                label={item.read ? 'Read' : 'Unread'}
                tone={item.read ? 'neutral' : 'warning'}
              />
            </button>
          ))}
        </div>
      </ModuleCard>
    </div>
  )
}
