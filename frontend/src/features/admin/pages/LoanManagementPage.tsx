import { useMemo, useState } from 'react'
import { Check, CheckCircle2, Clock, HandCoins, X } from 'lucide-react'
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
import { decideLoan } from '@/services/platformApi'
import { formatCurrencyINR } from '@/utils/format'

const theme = MODULE_THEMES.loans

function tone(status: string) {
  if (status === 'Approved' || status === 'Disbursed' || status === 'Active') return 'success' as const
  if (status === 'Rejected') return 'danger' as const
  if (status === 'Escalated') return 'danger' as const
  return 'warning' as const
}

function isOpen(status: string) {
  return (
    status === 'Under Review' ||
    status === 'Pending Documents' ||
    status === 'Submitted' ||
    status === 'Escalated'
  )
}

export function LoanManagementPage() {
  const { user } = useAuth()
  const { state } = usePlatform()
  const items = state.loans
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Escalated' | 'Open'>('Escalated')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null)

  const rows = useMemo(
    () =>
      items
        .filter((loan) => {
          if (statusFilter === 'Escalated') return loan.status === 'Escalated'
          if (statusFilter === 'Open') return isOpen(loan.status)
          return true
        })
        .filter((loan) =>
          `${loan.id} ${loan.applicant} ${loan.category} ${loan.bankName}`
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

  const selected = items.find((l) => l.id === selectedId)
  const pending = items.filter((l) => isOpen(l.status)).length
  const escalated = items.filter((l) => l.status === 'Escalated').length
  const approved = items.filter((l) => l.status === 'Approved')

  const decide = (id: string, status: 'Approved' | 'Rejected') => {
    if (!user) return
    const result = decideLoan(user, id, status)
    setNotice({ text: result.message, ok: result.success && status === 'Approved' })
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
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Loan Management"
        subtitle="Platform control tower for escalated loans above branch limit. Routine branch KYC stays with managers."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          { label: 'Applications', value: items.length, hint: 'All banks', tone: 'amber', icon: <HandCoins className="h-5 w-5" /> },
          { label: 'Escalated', value: escalated, hint: 'Above manager ceiling', tone: 'rose', icon: <Clock className="h-5 w-5" /> },
          {
            label: 'Awaiting decision',
            value: pending,
            hint: 'Includes escalations',
            tone: 'orange',
            icon: <Clock className="h-5 w-5" />,
          },
          {
            label: 'Approved',
            value: approved.length,
            hint: formatCurrencyINR(approved.reduce((s, l) => s + l.amount, 0)),
            tone: 'emerald',
            icon: <CheckCircle2 className="h-5 w-5" />,
          },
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
          <ModuleToolbar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search loans"
            filters={
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                className="h-10 rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-3.5 text-sm"
              >
                <option value="Escalated">Escalated only</option>
                <option value="Open">All open</option>
                <option value="All">All loans</option>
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
                ? 'No escalated loans. Branch managers escalate when amount exceeds their ceiling.'
                : 'No loans match.'
            }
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
                  toneClassName="bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25"
                  onClick={() => decide(selected.id, 'Approved')}
                >
                  Approve
                </PrimaryActionButton>
                <PrimaryActionButton
                  className="justify-center"
                  toneClassName="bg-rose-600 hover:bg-rose-500 shadow-rose-600/25"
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
              {selected.outstanding ? (
                <DetailRow label="Outstanding" value={formatCurrencyINR(selected.outstanding)} />
              ) : null}
              {selected.nextEmiDue ? (
                <DetailRow label="Next EMI due" value={selected.nextEmiDue} />
              ) : null}
              <DetailRow label="Applied On" value={selected.appliedOn} />
              <DetailRow label="Status" value={<StatusBadge label={selected.status} tone={tone(selected.status)} />} />
              <DetailRow
                label="Branch ceiling"
                value={formatCurrencyINR(state.settings.loanApprovalLimit)}
              />
              {selected.scheduleActive ||
              selected.status === 'Approved' ||
              selected.status === 'Active' ||
              selected.status === 'Disbursed' ? (
                <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                  EMI schedule is active. Customer can pay EMI from My Loans using an active account.
                </p>
              ) : null}
              {selected.status === 'Escalated' ? (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  Escalated by branch manager — admin may approve above the branch loan ceiling.
                </p>
              ) : null}
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
