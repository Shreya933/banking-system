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
import { complaints as seed } from '@/features/admin/data/moduleData'

const theme = MODULE_THEMES.support

function statusTone(status: string) {
  if (status === 'Resolved') return 'success' as const
  if (status === 'In Progress') return 'info' as const
  return 'warning' as const
}

function priorityTone(priority: string) {
  if (priority === 'High') return 'danger' as const
  if (priority === 'Medium') return 'warning' as const
  return 'neutral' as const
}

function nextStatus(status: string): 'In Progress' | 'Resolved' | null {
  if (status === 'Open') return 'In Progress'
  if (status === 'In Progress') return 'Resolved'
  return null
}

function nextLabel(status: string) {
  if (status === 'Open') return 'Start Progress'
  if (status === 'In Progress') return 'Mark Resolved'
  return ''
}

export function SupportComplaintsPage() {
  const [search, setSearch] = useState('')
  const [items, setItems] = useState(seed)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const rows = useMemo(
    () =>
      items.filter((item) =>
        `${item.id} ${item.customer} ${item.subject} ${item.bankName}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [items, search],
  )

  const selected = items.find((i) => i.id === selectedId)
  const open = items.filter((i) => i.status === 'Open').length
  const inProgress = items.filter((i) => i.status === 'In Progress').length
  const resolved = items.filter((i) => i.status === 'Resolved').length

  const advance = (id: string) => {
    const current = items.find((i) => i.id === id)
    if (!current) return
    const next = nextStatus(current.status)
    if (!next) return
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: next, updated: 'Just now' } : i)))
    setNotice(`Ticket ${id} moved to ${next}.`)
  }

  return (
    <div>
      <PageHeader
        title="Support & Complaints"
        subtitle="Platform support tickets and complaint resolution tracking."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          { label: 'Total Tickets', value: items.length, hint: 'All banks', tone: 'rose', icon: <Headphones className="h-5 w-5" /> },
          { label: 'Open', value: open, hint: 'Awaiting pickup', tone: 'amber', icon: <AlertCircle className="h-5 w-5" /> },
          { label: 'In Progress', value: inProgress, hint: 'Being handled', tone: 'blue', icon: <Loader2 className="h-5 w-5" /> },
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

      <div className="grid gap-5 xl:grid-cols-[1.6fr_0.7fr]">
        <ModuleCard>
          <ModuleToolbar search={search} onSearchChange={setSearch} placeholder="Search tickets" />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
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
                        row.status === 'Open'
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
                toneClassName={`${theme.button} shadow-lg`}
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
              <DetailRow label="Last Update" value={selected.updated} />
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
