import { useMemo, useState } from 'react'
import { Check, CheckCircle2, Clock, HandCoins, X, XCircle } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { loans as seed } from '@/features/admin/data/moduleData'
import { formatCurrencyINR } from '@/utils/format'

const theme = MODULE_THEMES.loans

function tone(status: string) {
  if (status === 'Approved') return 'success' as const
  if (status === 'Rejected') return 'danger' as const
  return 'warning' as const
}

function isOpen(status: string) {
  return status === 'Under Review' || status === 'Pending Documents'
}

export function LoanManagementPage() {
  const [search, setSearch] = useState('')
  const [items, setItems] = useState(seed)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null)

  const rows = useMemo(
    () =>
      items.filter((loan) =>
        `${loan.id} ${loan.applicant} ${loan.category} ${loan.bankName}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [items, search],
  )

  const selected = items.find((l) => l.id === selectedId)
  const pending = items.filter((l) => isOpen(l.status)).length
  const approved = items.filter((l) => l.status === 'Approved')
  const rejected = items.filter((l) => l.status === 'Rejected').length

  const decide = (id: string, status: 'Approved' | 'Rejected') => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)))
    setNotice({ text: `Loan ${id} ${status.toLowerCase()}.`, ok: status === 'Approved' })
  }

  const actionButtons = (id: string) => (
    <div className="flex gap-2">
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
        onClick={(e) => {
          e.stopPropagation()
          decide(id, 'Approved')
        }}
      >
        <Check className="h-3.5 w-3.5" /> Approve
      </button>
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
        onClick={(e) => {
          e.stopPropagation()
          decide(id, 'Rejected')
        }}
      >
        <X className="h-3.5 w-3.5" /> Reject
      </button>
    </div>
  )

  return (
    <div>
      <PageHeader
        title="Loan Management"
        subtitle="Loan applications across participating banks."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          { label: 'Applications', value: items.length, hint: 'All banks', tone: 'amber', icon: <HandCoins className="h-5 w-5" /> },
          { label: 'Awaiting Decision', value: pending, hint: 'Review / documents', tone: 'orange', icon: <Clock className="h-5 w-5" /> },
          {
            label: 'Approved',
            value: approved.length,
            hint: formatCurrencyINR(approved.reduce((s, l) => s + l.amount, 0)),
            tone: 'emerald',
            icon: <CheckCircle2 className="h-5 w-5" />,
          },
          { label: 'Rejected', value: rejected, hint: 'Declined', tone: 'rose', icon: <XCircle className="h-5 w-5" /> },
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

      <div className="grid gap-5 xl:grid-cols-[1.6fr_0.7fr]">
        <ModuleCard>
          <ModuleToolbar search={search} onSearchChange={setSearch} placeholder="Search loans" />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              { key: 'id', header: 'Loan ID', render: (row) => row.id },
              { key: 'bank', header: 'Bank', render: (row) => row.bankName },
              { key: 'applicant', header: 'Customer', render: (row) => row.applicant },
              { key: 'category', header: 'Type', render: (row) => row.category },
              {
                key: 'amount',
                header: 'Amount',
                render: (row) => <span className="font-semibold">{formatCurrencyINR(row.amount)}</span>,
              },
              { key: 'rate', header: 'Rate', render: (row) => `${row.interestRate}%` },
              { key: 'appliedOn', header: 'Applied', render: (row) => row.appliedOn },
              {
                key: 'status',
                header: 'Status',
                render: (row) => <StatusBadge label={row.status} tone={tone(row.status)} />,
              },
              {
                key: 'actions',
                header: 'Decision',
                render: (row) =>
                  isOpen(row.status) ? actionButtons(row.id) : <span className="text-xs text-[#94A3B8]">—</span>,
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="Loan Details"
          emptyText="Select a loan application to view details."
          accentClassName={theme.bar}
          hasSelection={Boolean(selected)}
          footer={
            selected && isOpen(selected.status) ? (
              <div className="grid grid-cols-2 gap-2">
                <PrimaryActionButton
                  className="justify-center"
                  toneClassName="bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/25"
                  onClick={() => decide(selected.id, 'Approved')}
                >
                  Approve
                </PrimaryActionButton>
                <PrimaryActionButton
                  className="justify-center"
                  toneClassName="bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-600/25"
                  onClick={() => decide(selected.id, 'Rejected')}
                >
                  Reject
                </PrimaryActionButton>
              </div>
            ) : null
          }
        >
          {selected ? (
            <>
              <DetailRow label="Loan ID" value={selected.id} />
              <DetailRow label="Applicant" value={selected.applicant} />
              <DetailRow label="Bank" value={selected.bankName} />
              <DetailRow label="Type" value={selected.category} />
              <DetailRow label="Amount" value={<span className="font-bold">{formatCurrencyINR(selected.amount)}</span>} />
              <DetailRow label="Interest Rate" value={`${selected.interestRate}%`} />
              {selected.emi ? <DetailRow label="EMI" value={formatCurrencyINR(selected.emi)} /> : null}
              {selected.outstanding ? <DetailRow label="Outstanding" value={formatCurrencyINR(selected.outstanding)} /> : null}
              <DetailRow label="Applied On" value={selected.appliedOn} />
              <DetailRow label="Status" value={<StatusBadge label={selected.status} tone={tone(selected.status)} />} />
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
