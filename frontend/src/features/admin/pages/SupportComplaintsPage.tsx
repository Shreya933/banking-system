import { useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Headphones, Loader2 } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { advanceComplaint } from '@/services/platformApi'

const theme = MODULE_THEMES.support

function statusTone(status: string) {
  if (status === 'Resolved') return 'success' as const
  if (status === 'In Progress') return 'info' as const
  if (status === 'Escalated') return 'danger' as const
  return 'warning' as const
}

function priorityTone(priority: string) {
  if (priority === 'High') return 'danger' as const
  if (priority === 'Medium') return 'warning' as const
  return 'neutral' as const
}

function nextStatus(status: string): 'In Progress' | 'Resolved' | null {
  if (status === 'Open') return 'In Progress'
  if (status === 'In Progress' || status === 'Escalated') return 'Resolved'
  return null
}

function nextLabel(status: string) {
  if (status === 'Open') return 'Start Progress'
  if (status === 'In Progress') return 'Mark Resolved'
  if (status === 'Escalated') return 'Resolve escalation'
  return ''
}

export function SupportComplaintsPage() {
  const { user } = useAuth()
  const { state } = usePlatform()
  const items = state.complaints
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Escalated' | 'Open'>('Escalated')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const rows = useMemo(
    () =>
      items
        .filter((item) => {
          if (statusFilter === 'Escalated') return item.status === 'Escalated'
          if (statusFilter === 'Open') {
            return item.status === 'Open' || item.status === 'In Progress' || item.status === 'Escalated'
          }
          return true
        })
        .filter((item) =>
          `${item.id} ${item.customer} ${item.subject} ${item.bankName}`
            .toLowerCase()
            .includes(search.toLowerCase()),
        )
        .sort((a, b) => {
          if (a.status === 'Escalated' && b.status !== 'Escalated') return -1
          if (b.status === 'Escalated' && a.status !== 'Escalated') return 1
          return 0
        }),
    [items, search, statusFilter],
  )

  const selected = items.find((i) => i.id === selectedId)
  const open = items.filter((i) => i.status === 'Open').length
  const inProgress = items.filter((i) => i.status === 'In Progress').length
  const escalated = items.filter((i) => i.status === 'Escalated').length
  const resolved = items.filter((i) => i.status === 'Resolved').length

  const advance = (id: string) => {
    if (!user) return
    const current = items.find((i) => i.id === id)
    if (!current) return
    const next = nextStatus(current.status)
    if (!next) return
    const result = advanceComplaint(user, id, next)
    setNotice(result.message)
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Support & Complaints"
        subtitle="Control tower for escalated tickets. First-line branch support stays with managers."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          { label: 'Total tickets', value: items.length, hint: 'All banks', tone: 'rose', icon: <Headphones className="h-5 w-5" /> },
          { label: 'Escalated', value: escalated, hint: 'Needs admin', tone: 'rose', icon: <AlertCircle className="h-5 w-5" /> },
          { label: 'Open / in progress', value: open + inProgress, hint: 'Active workload', tone: 'amber', icon: <Loader2 className="h-5 w-5" /> },
          { label: 'Resolved', value: resolved, hint: 'Closed out', tone: 'emerald', icon: <CheckCircle2 className="h-5 w-5" /> },
        ]}
      />

      {notice ? (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
          <span>{notice}</span>
          <button type="button" className="text-xs underline" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
        <ModuleCard>
          <ModuleToolbar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search tickets"
            filters={
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                className="h-10 rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-3.5 text-sm"
              >
                <option value="Escalated">Escalated only</option>
                <option value="Open">All open</option>
                <option value="All">All tickets</option>
              </select>
            }
          />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
            emptyMessage={
              statusFilter === 'Escalated'
                ? 'No escalated complaints. Branch managers escalate when they need admin help.'
                : 'No tickets match.'
            }
            columns={[
              { key: 'id', header: 'Ticket ID', render: (row) => row.id },
              { key: 'bank', header: 'Bank', render: (row) => row.bankName },
              { key: 'customer', header: 'Customer', render: (row) => row.customer },
              { key: 'subject', header: 'Subject', render: (row) => row.subject },
              { key: 'category', header: 'Category', render: (row) => row.category },
              {
                key: 'priority',
                header: 'Priority',
                render: (row) => <StatusBadge label={row.priority} tone={priorityTone(row.priority)} />,
              },
              {
                key: 'status',
                header: 'Status',
                render: (row) => <StatusBadge label={row.status} tone={statusTone(row.status)} />,
              },
              { key: 'updated', header: 'Last Update', render: (row) => row.updated },
              {
                key: 'actions',
                header: 'Action',
                render: (row) =>
                  nextStatus(row.status) ? (
                    <button
                      type="button"
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                        row.status === 'Escalated'
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          : row.status === 'Open'
                            ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation()
                        advance(row.id)
                      }}
                    >
                      {nextLabel(row.status)}
                    </button>
                  ) : (
                    <span className="text-xs text-[#94A3B8]">Closed</span>
                  ),
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="Ticket Details"
          emptyText="Select a ticket to view details."
          accentClassName={theme.bar}
          hasSelection={Boolean(selected)}
          footer={
            selected && nextStatus(selected.status) ? (
              <PrimaryActionButton
                className="w-full justify-center"
                toneClassName={`${theme.button}`}
                onClick={() => advance(selected.id)}
              >
                {nextLabel(selected.status)}
              </PrimaryActionButton>
            ) : null
          }
        >
          {selected ? (
            <>
              <DetailRow label="Ticket ID" value={selected.id} />
              <DetailRow label="Customer" value={selected.customer} />
              <DetailRow label="Bank" value={selected.bankName} />
              <DetailRow label="Subject" value={selected.subject} />
              <DetailRow label="Category" value={selected.category} />
              <DetailRow label="Priority" value={<StatusBadge label={selected.priority} tone={priorityTone(selected.priority)} />} />
              <DetailRow label="Status" value={<StatusBadge label={selected.status} tone={statusTone(selected.status)} />} />
              <DetailRow label="Linked txn" value={selected.linkedTransactionId ?? '—'} />
              <DetailRow label="Last Update" value={selected.updated} />
              {selected.status === 'Escalated' ? (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  Escalated from branch — resolve here as platform control tower.
                </p>
              ) : null}
              {(selected.messages ?? []).length > 0 ? (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold tracking-wide text-admin-on-surface-variant uppercase">
                    Thread
                  </p>
                  {(selected.messages ?? []).slice(-4).map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-lg border border-admin-outline-variant bg-admin-surface-low px-3 py-2 text-xs"
                    >
                      <p className="text-admin-on-surface-variant">
                        {msg.author} · {msg.role} · {msg.at}
                      </p>
                      <p className="mt-1 text-admin-on-surface">{msg.body}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
