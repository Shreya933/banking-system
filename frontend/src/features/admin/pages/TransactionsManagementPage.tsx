import { useMemo, useState } from 'react'
import { AlertTriangle, ArrowLeftRight, CheckCircle2, Clock, Flag } from 'lucide-react'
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
import { flagTransaction } from '@/services/platformApi'
import { formatCurrencyINR } from '@/utils/format'

const theme = MODULE_THEMES.transactions

function tone(status: string) {
  if (status === 'Success' || status === 'Completed') return 'success' as const
  if (status === 'Pending') return 'warning' as const
  if (status === 'Flagged') return 'danger' as const
  return 'neutral' as const
}

export function TransactionsManagementPage() {
  const { user } = useAuth()
  const { state } = usePlatform()
  const items = state.transactions
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const rows = useMemo(
    () =>
      items.filter((txn) => {
        const matchesSearch = `${txn.id} ${txn.sourceAccount} ${txn.destinationAccount} ${txn.bankName}`
          .toLowerCase()
          .includes(search.toLowerCase())
        const matchesType = type === 'All' || txn.type === type
        return matchesSearch && matchesType
      }),
    [items, search, type],
  )

  const selected = items.find((t) => t.id === selectedId)
  const flagged = items.filter((t) => t.status === 'Flagged').length
  const pending = items.filter((t) => t.status === 'Pending').length
  const successful = items.filter((t) => t.status === 'Success' || t.status === 'Completed').length

  const clearFlag = (id: string) => {
    if (!user) return
    const result = flagTransaction(user, id, 'Success')
    setNotice(result.message)
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Transactions Management"
        subtitle="Platform-wide transaction monitoring with bank isolation fields."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          { label: 'Transactions', value: items.length, hint: 'All banks', tone: 'cyan', icon: <ArrowLeftRight className="h-5 w-5" /> },
          { label: 'Successful', value: successful, hint: 'Settled', tone: 'emerald', icon: <CheckCircle2 className="h-5 w-5" /> },
          { label: 'Pending', value: pending, hint: 'Awaiting settlement', tone: 'amber', icon: <Clock className="h-5 w-5" /> },
          { label: 'Flagged', value: flagged, hint: 'Needs review', tone: 'rose', icon: <Flag className="h-5 w-5" /> },
        ]}
      />

      {notice ? (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> {notice}
          </span>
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
            placeholder="Search transactions"
            filters={
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="h-[42px] rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-4 py-2.5 text-sm"
              >
                <option>All</option>
                <option>UPI Payment</option>
                <option>Salary Credit</option>
                <option>Transfer</option>
                <option>Deposit</option>
                <option>NEFT</option>
              </select>
            }
          />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              { key: 'id', header: 'Txn ID', render: (row) => row.id },
              { key: 'bank', header: 'Bank', render: (row) => row.bankName },
              { key: 'source', header: 'Source', render: (row) => row.sourceAccount },
              { key: 'dest', header: 'Destination', render: (row) => row.destinationAccount },
              { key: 'type', header: 'Type', render: (row) => row.type },
              {
                key: 'amount',
                header: 'Amount',
                render: (row) => (
                  <span className="font-semibold text-cyan-800">{formatCurrencyINR(Math.abs(row.amount))}</span>
                ),
              },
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
                  row.status === 'Flagged' ? (
                    <button
                      type="button"
                      className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                      onClick={(e) => {
                        e.stopPropagation()
                        clearFlag(row.id)
                      }}
                    >
                      Clear Flag
                    </button>
                  ) : (
                    <span className="text-xs text-[#94A3B8]">—</span>
                  ),
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="Transaction Details"
          emptyText="Select a transaction to view details."
          accentClassName={theme.bar}
          hasSelection={Boolean(selected)}
          footer={
            selected && selected.status === 'Flagged' ? (
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-xs font-medium text-rose-600">
                  <AlertTriangle className="h-4 w-4" /> This transaction is flagged for review.
                </p>
                <PrimaryActionButton
                  className="w-full justify-center"
                  toneClassName="bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25"
                  onClick={() => clearFlag(selected.id)}
                >
                  Clear Flag
                </PrimaryActionButton>
              </div>
            ) : null
          }
        >
          {selected ? (
            <>
              <DetailRow label="Txn ID" value={selected.id} />
              <DetailRow label="Bank" value={selected.bankName} />
              <DetailRow label="Source" value={selected.sourceAccount} />
              <DetailRow label="Destination" value={selected.destinationAccount} />
              <DetailRow label="Type" value={selected.type} />
              <DetailRow label="Amount" value={<span className="font-bold">{formatCurrencyINR(Math.abs(selected.amount))}</span>} />
              <DetailRow label="Date" value={selected.date} />
              {selected.description ? <DetailRow label="Description" value={selected.description} /> : null}
              <DetailRow label="Status" value={<StatusBadge label={selected.status} tone={tone(selected.status)} />} />
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
