import { useMemo, useState } from 'react'
import { Check, CheckCircle2, Clock, ShieldCheck, X, XCircle } from 'lucide-react'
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
import { decideKyc } from '@/services/platformApi'

const theme = MODULE_THEMES.kyc

function tone(status: string) {
  if (status === 'Approved') return 'success' as const
  if (status === 'Rejected') return 'danger' as const
  return 'warning' as const
}

export function KycVerificationPage() {
  const { user } = useAuth()
  const { state } = usePlatform()
  const items = state.kycRequests
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null)

  const rows = useMemo(
    () =>
      items.filter((item) =>
        `${item.id} ${item.customer} ${item.document} ${item.bankName}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [items, search],
  )

  const selected = items.find((i) => i.id === selectedId)
  const pending = items.filter((i) => i.status === 'Pending').length
  const approved = items.filter((i) => i.status === 'Approved').length
  const rejected = items.filter((i) => i.status === 'Rejected').length

  const decide = (id: string, status: 'Approved' | 'Rejected') => {
    if (!user) return
    const result = decideKyc(user, id, status)
    setNotice({ text: result.message, ok: result.success && status === 'Approved' })
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="KYC & Verification"
        subtitle="Approve customer KYC to activate savings accounts across participating banks."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          { label: 'Total Requests', value: items.length, hint: 'All banks', tone: 'blue', icon: <ShieldCheck className="h-5 w-5" /> },
          { label: 'Pending', value: pending, hint: 'Awaiting review', tone: 'amber', icon: <Clock className="h-5 w-5" /> },
          { label: 'Approved', value: approved, hint: 'Verified', tone: 'emerald', icon: <CheckCircle2 className="h-5 w-5" /> },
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

      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
        <ModuleCard>
          <ModuleToolbar search={search} onSearchChange={setSearch} placeholder="Search KYC requests" />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              { key: 'id', header: 'Request ID', render: (row) => row.id },
              { key: 'bank', header: 'Bank', render: (row) => row.bankName },
              { key: 'customer', header: 'Customer', render: (row) => row.customer },
              { key: 'document', header: 'Documents', render: (row) => row.document },
              { key: 'submittedOn', header: 'Submitted', render: (row) => row.submittedOn },
              {
                key: 'status',
                header: 'Status',
                render: (row) => <StatusBadge label={row.status} tone={tone(row.status)} />,
              },
              {
                key: 'actions',
                header: 'Review',
                render: (row) =>
                  row.status === 'Pending' ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        onClick={(e) => {
                          e.stopPropagation()
                          decide(row.id, 'Approved')
                        }}
                      >
                        <Check className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        onClick={(e) => {
                          e.stopPropagation()
                          decide(row.id, 'Rejected')
                        }}
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-[#94A3B8]">No action</span>
                  ),
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="KYC Details"
          emptyText="Select a KYC request to view details."
          accentClassName={theme.bar}
          hasSelection={Boolean(selected)}
          footer={
            selected && selected.status === 'Pending' ? (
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
              <DetailRow label="Request ID" value={selected.id} />
              <DetailRow label="Customer" value={selected.customer} />
              <DetailRow label="Bank" value={selected.bankName} />
              <DetailRow label="Documents" value={selected.document} />
              <DetailRow label="Submitted" value={selected.submittedOn} />
              <DetailRow label="Status" value={<StatusBadge label={selected.status} tone={tone(selected.status)} />} />
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
