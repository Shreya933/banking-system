import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Flag, Loader2, RotateCcw, Send } from 'lucide-react'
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
import { resolveFundTransfer } from '@/services/platformApi'
import { formatCurrencyINR } from '@/utils/format'

const theme = MODULE_THEMES.fundTransfers

function tone(status: string) {
  if (status === 'Success') return 'success' as const
  if (status === 'Processing') return 'warning' as const
  if (status === 'Failed') return 'danger' as const
  if (status === 'Flagged') return 'danger' as const
  return 'neutral' as const
}

function canAct(status: string) {
  return status === 'Processing' || status === 'Failed'
}

export function FundTransferManagementPage() {
  const { user } = useAuth()
  const { state } = usePlatform()
  const items = state.fundTransfers
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null)

  const rows = useMemo(
    () =>
      items.filter((transfer) =>
        `${transfer.id} ${transfer.sender} ${transfer.receiver} ${transfer.bankName}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [items, search],
  )

  const selected = items.find((t) => t.id === selectedId)
  const processing = items.filter((t) => t.status === 'Processing').length
  const failed = items.filter((t) => t.status === 'Failed').length
  const success = items.filter((t) => t.status === 'Success')
  const flagged = items.filter((t) => t.status === 'Flagged').length

  const resolve = (id: string, status: 'Success' | 'Flagged', text: string, ok: boolean) => {
    if (!user) return
    const action = status === 'Flagged' ? 'Flag' : items.find((t) => t.id === id)?.status === 'Failed' ? 'Retry' : 'Approve'
    const result = resolveFundTransfer(user, id, action)
    setNotice({ text: result.success ? text : result.message, ok: result.success && ok })
  }

  const actionLabel = (status: string) => (status === 'Failed' ? 'Retry' : 'Approve')

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Fund Transfer Management"
        subtitle="Cross-bank transfer records, pending and flagged activity."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          { label: 'Transfers', value: items.length, hint: 'All banks', tone: 'orange', icon: <Send className="h-5 w-5" /> },
          {
            label: 'Successful',
            value: success.length,
            hint: formatCurrencyINR(success.reduce((s, t) => s + t.amount, 0)),
            tone: 'emerald',
            icon: <CheckCircle2 className="h-5 w-5" />,
          },
          { label: 'Processing / Failed', value: `${processing} / ${failed}`, hint: 'Needs action', tone: 'amber', icon: <Loader2 className="h-5 w-5" /> },
          { label: 'Flagged', value: flagged, hint: 'Under investigation', tone: 'rose', icon: <Flag className="h-5 w-5" /> },
        ]}
      />

      {notice ? (
        <div
          className={`mb-4 flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-medium ${
            notice.ok ? 'border-emerald-100 bg-emerald-50 text-emerald-700' : 'border-rose-100 bg-rose-50 text-rose-700'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" className="text-xs underline" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
        <ModuleCard>
          <ModuleToolbar search={search} onSearchChange={setSearch} placeholder="Search transfers" />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              { key: 'id', header: 'Transfer ID', render: (row) => row.id },
              { key: 'bank', header: 'Bank', render: (row) => row.bankName },
              { key: 'sender', header: 'Sender', render: (row) => row.sender },
              { key: 'receiver', header: 'Receiver', render: (row) => row.receiver },
              {
                key: 'amount',
                header: 'Amount',
                render: (row) => <span className="font-semibold">{formatCurrencyINR(row.amount)}</span>,
              },
              { key: 'mode', header: 'Type', render: (row) => row.mode },
              { key: 'date', header: 'Date', render: (row) => row.date },
              {
                key: 'status',
                header: 'Status',
                render: (row) => <StatusBadge label={row.status} tone={tone(row.status)} />,
              },
              {
                key: 'actions',
                header: 'Action',
                render: (row) =>
                  canAct(row.status) ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        onClick={(e) => {
                          e.stopPropagation()
                          resolve(
                            row.id,
                            'Success',
                            `Transfer ${row.id} ${row.status === 'Failed' ? 'retried and completed' : 'approved'}.`,
                            true,
                          )
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> {actionLabel(row.status)}
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        onClick={(e) => {
                          e.stopPropagation()
                          resolve(row.id, 'Flagged', `Transfer ${row.id} flagged for investigation.`, false)
                        }}
                      >
                        <Flag className="h-3.5 w-3.5" /> Flag
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-[#94A3B8]">—</span>
                  ),
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="Transfer Details"
          emptyText="Select a transfer to view details."
          accentClassName={theme.bar}
          hasSelection={Boolean(selected)}
          footer={
            selected && canAct(selected.status) ? (
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-xs font-medium text-amber-700">
                  <AlertTriangle className="h-4 w-4" /> Transfer is {selected.status.toLowerCase()}.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <PrimaryActionButton
                    className="justify-center"
                    toneClassName="bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25"
                    onClick={() =>
                      resolve(
                        selected.id,
                        'Success',
                        `Transfer ${selected.id} ${selected.status === 'Failed' ? 'retried and completed' : 'approved'}.`,
                        true,
                      )
                    }
                  >
                    {actionLabel(selected.status)}
                  </PrimaryActionButton>
                  <PrimaryActionButton
                    className="justify-center"
                    toneClassName="bg-rose-600 hover:bg-rose-500 shadow-rose-600/25"
                    onClick={() => resolve(selected.id, 'Flagged', `Transfer ${selected.id} flagged for investigation.`, false)}
                  >
                    Flag
                  </PrimaryActionButton>
                </div>
              </div>
            ) : null
          }
        >
          {selected ? (
            <>
              <DetailRow label="Transfer ID" value={selected.id} />
              <DetailRow label="Bank" value={selected.bankName} />
              <DetailRow label="Sender" value={selected.sender} />
              <DetailRow label="Receiver" value={selected.receiver} />
              <DetailRow label="Amount" value={<span className="font-bold">{formatCurrencyINR(selected.amount)}</span>} />
              <DetailRow label="Mode" value={selected.mode} />
              <DetailRow label="Date" value={selected.date} />
              <DetailRow label="Status" value={<StatusBadge label={selected.status} tone={tone(selected.status)} />} />
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
