import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CreditCard,
  FileWarning,
  Landmark,
  ShieldAlert,
} from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import {
  decideKycRequest,
  decideLoanRequest,
  decideTransfer,
  fetchBranchCustomers,
  fetchManagerApprovalQueue,
  type ApiBranchCustomer,
  type ApiManagerApprovalItem,
  type ApiManagerQueue,
  type ManagerApprovalKind,
} from '@/services/bankingApi'
import { classNames, formatCurrencyINR } from '@/utils/format'

type Tab = 'inbox' | 'customers'

const KIND_LABEL: Record<ManagerApprovalKind, string> = {
  kyc: 'KYC',
  card: 'Card',
  loan: 'Loan',
  transfer: 'Transfer',
  complaint: 'Support',
}

const EMPTY_QUEUE: ApiManagerQueue = {
  items: [],
  counts: { kyc: 0, card: 0, loan: 0, transfer: 0, complaint: 0, total: 0 },
  settings: { loanApprovalLimit: 2500000, highValueTransferThreshold: 50000 },
}

export function CustomerServicePage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('inbox')
  const [kindFilter, setKindFilter] = useState<'All' | ManagerApprovalKind>('All')
  const [search, setSearch] = useState('')
  const [customerSearch, setCustomerSearch] = useState('')
  const [customerStatus, setCustomerStatus] = useState('All')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [queue, setQueue] = useState<ApiManagerQueue>(EMPTY_QUEUE)
  const [customers, setCustomers] = useState<ApiBranchCustomer[]>([])

  const reload = useCallback(async () => {
    const [nextQueue, nextCustomers] = await Promise.all([
      fetchManagerApprovalQueue(),
      fetchBranchCustomers(),
    ])
    setQueue(nextQueue)
    setCustomers(nextCustomers)
  }, [])

  useEffect(() => {
    if (!user || user.role !== 'manager') return
    void reload().catch((err) =>
      setError(err instanceof Error ? err.message : 'Could not load approvals.'),
    )
  }, [user, reload])

  const filteredInbox = useMemo(
    () =>
      queue.items.filter((item) => {
        if (kindFilter !== 'All' && item.kind !== kindFilter) return false
        const hay = `${item.id} ${item.title} ${item.customer} ${item.detail}`.toLowerCase()
        return !search || hay.includes(search.toLowerCase())
      }),
    [queue.items, kindFilter, search],
  )

  const selected: ApiManagerApprovalItem | undefined =
    filteredInbox.find((i) => i.id === selectedId) ?? filteredInbox[0]

  const filteredCustomers = useMemo(
    () =>
      customers.filter(
        (item) =>
          (customerStatus === 'All' || item.status === customerStatus) &&
          `${item.name} ${item.email} ${item.id}`
            .toLowerCase()
            .includes(customerSearch.toLowerCase()),
      ),
    [customers, customerSearch, customerStatus],
  )

  const run = async (action: () => Promise<unknown>, successMessage: string) => {
    setError('')
    setLoading(true)
    try {
      await action()
      setNotice(successMessage)
      setNote('')
      await reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Decision failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Customer Service"
        subtitle="Approvals inbox for KYC, loans, and high-value transfers — live MongoDB, branch scoped."
      />

      <ModuleStatCards
        stats={[
          {
            label: 'Pending total',
            value: queue.counts.total,
            hint: 'Needs your decision',
            icon: <FileWarning className="h-5 w-5" />,
          },
          {
            label: 'KYC',
            value: queue.counts.kyc,
            hint: 'Identity reviews',
            icon: <ShieldAlert className="h-5 w-5" />,
          },
          {
            label: 'Loans',
            value: queue.counts.loan,
            hint: 'Product requests',
            icon: <CreditCard className="h-5 w-5" />,
          },
          {
            label: 'Transfers',
            value: queue.counts.transfer,
            hint: 'High-value holds',
            icon: <Landmark className="h-5 w-5" />,
          },
        ]}
      />

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      {notice ? (
        <div className="rounded-xl border border-admin-outline-variant bg-admin-surface-low px-4 py-2.5 text-sm">
          {notice}
          <button type="button" className="ml-3 text-xs underline" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['inbox', 'Approvals inbox'],
            ['customers', 'Branch customers'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={classNames(
              'rounded-full px-4 py-2 text-sm font-semibold transition',
              tab === key
                ? 'bg-deep-teal text-white'
                : 'border border-admin-outline-variant bg-admin-surface-lowest text-admin-on-surface hover:bg-admin-surface-low',
            )}
          >
            {label}
            {key === 'inbox' && queue.counts.total > 0 ? (
              <span className="ml-2 rounded-full bg-white/20 px-1.5 py-0.5 text-[10px]">
                {queue.counts.total}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {tab === 'inbox' ? (
        <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]">
          <ModuleCard className="min-w-0 overflow-hidden">
            <ModuleToolbar
              search={search}
              onSearchChange={setSearch}
              placeholder="Search approvals"
              filters={
                <select
                  value={kindFilter}
                  onChange={(e) => setKindFilter(e.target.value as typeof kindFilter)}
                  className="h-10 rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-3.5 text-sm"
                >
                  <option value="All">All types</option>
                  <option value="kyc">KYC</option>
                  <option value="loan">Loans</option>
                  <option value="transfer">Transfers</option>
                </select>
              }
            />
            <DataTable
              rows={filteredInbox}
              rowKey={(row) => row.id}
              selectedKey={selected?.id}
              onRowClick={(row) => setSelectedId(row.id)}
              emptyMessage="No pending approvals for your branch."
              columns={[
                {
                  key: 'kind',
                  header: 'Type',
                  className: 'whitespace-nowrap',
                  render: (row) => <StatusBadge label={KIND_LABEL[row.kind]} tone="info" />,
                },
                {
                  key: 'id',
                  header: 'Ref',
                  className: 'whitespace-nowrap',
                  render: (row) => row.id.slice(-8),
                },
                {
                  key: 'customer',
                  header: 'Customer',
                  className: 'min-w-[8rem]',
                  render: (row) => row.customer,
                },
                {
                  key: 'title',
                  header: 'Request',
                  className: 'min-w-[10rem] w-full',
                  render: (row) => (
                    <span className="line-clamp-2">
                      {row.title}
                      {row.amount != null ? ` · ${formatCurrencyINR(row.amount)}` : ''}
                    </span>
                  ),
                },
                {
                  key: 'priority',
                  header: 'Priority',
                  render: (row) => (
                    <StatusBadge
                      label={row.priority}
                      tone={
                        row.priority === 'High'
                          ? 'danger'
                          : row.priority === 'Medium'
                            ? 'warning'
                            : 'neutral'
                      }
                    />
                  ),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (row) => <StatusBadge label={row.status} tone="warning" />,
                },
              ]}
            />
          </ModuleCard>

          <DetailPanel
            title="Decision desk"
            hasSelection={Boolean(selected)}
            emptyText="Select a request to review and decide."
            footer={
              selected ? (
                <>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={2}
                    placeholder="Optional note to customer / audit log"
                    className="w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2 text-sm outline-none focus:border-deep-teal focus:ring-2 focus:ring-deep-teal/20"
                  />
                  {selected.kind === 'kyc' ? (
                    <div className="flex flex-col gap-2">
                      <PrimaryActionButton
                        className="w-full justify-center"
                        disabled={loading}
                        onClick={() =>
                          void run(
                            () => decideKycRequest(selected.id, 'Approved', note),
                            'KYC approved — accounts opened if needed.',
                          )
                        }
                      >
                        Approve KYC
                      </PrimaryActionButton>
                      <PrimaryActionButton
                        className="w-full justify-center"
                        disabled={loading}
                        toneClassName="border border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100 shadow-none"
                        onClick={() =>
                          void run(
                            () => decideKycRequest(selected.id, 'Resubmission Required', note),
                            'KYC marked for resubmission.',
                          )
                        }
                      >
                        Request resubmit
                      </PrimaryActionButton>
                      <PrimaryActionButton
                        className="w-full justify-center"
                        disabled={loading}
                        toneClassName="border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 shadow-none"
                        onClick={() =>
                          void run(
                            () => decideKycRequest(selected.id, 'Rejected', note),
                            'KYC rejected.',
                          )
                        }
                      >
                        Reject
                      </PrimaryActionButton>
                    </div>
                  ) : null}

                  {selected.kind === 'loan' ? (
                    <div className="flex flex-col gap-2">
                      <PrimaryActionButton
                        className="w-full justify-center"
                        disabled={loading}
                        onClick={() =>
                          void run(
                            () => decideLoanRequest(selected.id, 'Approved', note),
                            'Loan approved in database.',
                          )
                        }
                      >
                        Approve (within limit)
                      </PrimaryActionButton>
                      <PrimaryActionButton
                        className="w-full justify-center"
                        disabled={loading}
                        toneClassName="border border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100 shadow-none"
                        onClick={() =>
                          void run(
                            () => decideLoanRequest(selected.id, 'Escalated', note),
                            'Loan escalated to admin.',
                          )
                        }
                      >
                        Escalate to admin
                      </PrimaryActionButton>
                      <PrimaryActionButton
                        className="w-full justify-center"
                        disabled={loading}
                        toneClassName="border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 shadow-none"
                        onClick={() =>
                          void run(
                            () => decideLoanRequest(selected.id, 'Rejected', note),
                            'Loan rejected.',
                          )
                        }
                      >
                        Reject loan
                      </PrimaryActionButton>
                    </div>
                  ) : null}

                  {selected.kind === 'transfer' ? (
                    <div className="flex flex-col gap-2">
                      <PrimaryActionButton
                        className="w-full justify-center"
                        disabled={loading}
                        onClick={() =>
                          void run(
                            () => decideTransfer(selected.id, 'Approve'),
                            'Transfer approved — ledger posted.',
                          )
                        }
                      >
                        Approve &amp; post ledger
                      </PrimaryActionButton>
                      <PrimaryActionButton
                        className="w-full justify-center"
                        disabled={loading}
                        toneClassName="border border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100 shadow-none"
                        onClick={() =>
                          void run(
                            () => decideTransfer(selected.id, 'Hold'),
                            'Transfer held for review.',
                          )
                        }
                      >
                        Hold
                      </PrimaryActionButton>
                      <PrimaryActionButton
                        className="w-full justify-center"
                        disabled={loading}
                        toneClassName="border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 shadow-none"
                        onClick={() =>
                          void run(
                            () => decideTransfer(selected.id, 'Reject'),
                            'Transfer rejected.',
                          )
                        }
                      >
                        Reject transfer
                      </PrimaryActionButton>
                    </div>
                  ) : null}
                </>
              ) : null
            }
          >
            {selected ? (
              <>
                <DetailRow label="Type" value={KIND_LABEL[selected.kind]} />
                <DetailRow label="Reference" value={selected.id} />
                <DetailRow label="Customer" value={selected.customer} />
                <DetailRow label="Request" value={selected.title} />
                <DetailRow label="Detail" value={selected.detail} />
                {selected.amount != null ? (
                  <DetailRow label="Amount" value={formatCurrencyINR(selected.amount)} />
                ) : null}
                <DetailRow label="Status" value={selected.status} />
                <DetailRow label="Priority" value={selected.priority} />
                <DetailRow label="Submitted / updated" value={selected.submittedOn} />
                {selected.kind === 'loan' && selected.amount != null ? (
                  <p className="rounded-lg bg-admin-surface-low px-3 py-2 text-xs text-admin-on-surface-variant">
                    Branch loan limit:{' '}
                    {formatCurrencyINR(queue.settings.loanApprovalLimit)}. Escalate if above
                    limit.
                  </p>
                ) : null}
                {selected.kind === 'transfer' ? (
                  <p className="rounded-lg bg-admin-surface-low px-3 py-2 text-xs text-admin-on-surface-variant">
                    High-value threshold:{' '}
                    {formatCurrencyINR(queue.settings.highValueTransferThreshold)}. Approve posts
                    to the ledger.
                  </p>
                ) : null}
              </>
            ) : null}
          </DetailPanel>
        </div>
      ) : (
        <ModuleCard>
          <ModuleToolbar
            search={customerSearch}
            onSearchChange={setCustomerSearch}
            placeholder="Search customers"
            filters={
              <select
                value={customerStatus}
                onChange={(event) => setCustomerStatus(event.target.value)}
                className="h-10 rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-3.5 text-sm"
              >
                <option>All</option>
                <option>Active</option>
                <option>Inactive</option>
                <option>Pending</option>
              </select>
            }
          />
          <DataTable
            rows={filteredCustomers}
            rowKey={(row) => row.id}
            emptyMessage="No customers in your branch yet."
            columns={[
              { key: 'id', header: 'Customer ID', render: (row) => row.id.slice(-8) },
              { key: 'name', header: 'Name', render: (row) => row.name },
              { key: 'email', header: 'Email', render: (row) => row.email },
              {
                key: 'kyc',
                header: 'KYC',
                render: (row) => (
                  <StatusBadge
                    label={row.kycStatus}
                    tone={row.kycStatus === 'Approved' ? 'success' : 'warning'}
                  />
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (row) => (
                  <StatusBadge
                    label={row.status}
                    tone={row.status === 'Active' ? 'success' : 'neutral'}
                  />
                ),
              },
            ]}
          />
          <p className="mt-3 text-xs text-admin-on-surface-variant">
            {filteredCustomers.length} customers in your branch · decisions happen in Approvals
            inbox
          </p>
        </ModuleCard>
      )}
    </div>
  )
}
