import { useEffect, useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useMembership } from '@/features/platform/hooks/useMembership'
import {
  fetchAccountTransactions,
  fetchMyAccounts,
  type ApiAccount,
  type ApiTransaction,
} from '@/services/bankingApi'
import { formatCurrencyINR } from '@/utils/format'
import {
  downloadLedgerCsv,
  downloadTransactionReceipt,
} from '@/utils/statementDownload'

const filterControl =
  'h-10 rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-3.5 text-sm text-admin-on-surface outline-none focus:border-deep-teal focus:ring-2 focus:ring-deep-teal/20'

type LedgerRow = ApiTransaction & {
  accountLabel: string
  bankName: string
  date: string
  sourceAccount: string
  destinationAccount: string
  bankId: string
  bankNameField: string
  customerId?: string
  description?: string
}

export function CustomerTransactionsPage() {
  const { user } = useAuth()
  const { bankName } = useMembership()
  const [accounts, setAccounts] = useState<ApiAccount[]>([])
  const [ledger, setLedger] = useState<LedgerRow[]>([])
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [direction, setDirection] = useState<'All' | 'Credit' | 'Debit'>('All')
  const [accountId, setAccountId] = useState('All')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        const accs = await fetchMyAccounts()
        setAccounts(accs)
        const nested = await Promise.all(
          accs.map(async (account) => {
            const rows = await fetchAccountTransactions(account.id)
            return rows.map(
              (t): LedgerRow => ({
                ...t,
                description: t.description,
                accountLabel: `${account.type} · ${account.accountNumber}`,
                bankName: account.bankName || bankName,
                bankNameField: account.bankName || bankName,
                bankId: account.bankId,
                date: t.createdAt?.slice(0, 10) ?? '',
                sourceAccount: t.amount < 0 ? account.accountNumber : '—',
                destinationAccount: t.amount >= 0 ? account.accountNumber : '—',
                customerId: user?.customerId,
              }),
            )
          }),
        )
        setLedger(nested.flat().sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load transactions.')
      }
    })()
  }, [bankName, user?.customerId, user?.id])

  const rows = useMemo(
    () =>
      ledger.filter((txn) => {
        const hay = `${txn.id} ${txn.description} ${txn.type} ${txn.accountLabel}`.toLowerCase()
        if (search && !hay.includes(search.toLowerCase())) return false
        if (direction === 'Credit' && txn.amount < 0) return false
        if (direction === 'Debit' && txn.amount >= 0) return false
        if (accountId !== 'All' && txn.accountId !== accountId) return false
        return true
      }),
    [accountId, direction, ledger, search],
  )

  const selected = rows.find((r) => r.id === selectedId) ?? rows[0]

  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      <div className="flex justify-end">
        <PrimaryActionButton
          toneClassName="border border-admin-outline-variant bg-admin-surface-lowest text-admin-on-surface hover:bg-admin-surface-low shadow-none"
          disabled={rows.length === 0}
          onClick={() =>
            downloadLedgerCsv(
              rows.map((r) => ({
                id: r.id,
                date: r.date,
                type: r.type,
                description: r.description,
                amount: r.amount,
                status: r.status,
              })),
              'my-transactions.csv',
            )
          }
        >
          <Download className="h-4 w-4" />
          Download CSV
        </PrimaryActionButton>
      </div>

      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]">
        <ModuleCard className="min-w-0 overflow-hidden">
          <ModuleToolbar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search transactions"
            filters={
              <>
                <select
                  value={direction}
                  onChange={(e) => setDirection(e.target.value as typeof direction)}
                  className={filterControl}
                  aria-label="Credit or debit"
                >
                  <option value="All">All</option>
                  <option value="Credit">Credit</option>
                  <option value="Debit">Debit</option>
                </select>
                <select
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className={`${filterControl} max-w-[240px]`}
                  aria-label="Account"
                >
                  <option value="All">All accounts ({accounts.length})</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.type} · {a.accountNumber}
                    </option>
                  ))}
                </select>
              </>
            }
          />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selected?.id}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              {
                key: 'id',
                header: 'Txn ID',
                className: 'whitespace-nowrap',
                render: (row) => <span className="font-medium">{row.id}</span>,
              },
              {
                key: 'date',
                header: 'Date',
                className: 'whitespace-nowrap',
                render: (row) => row.date || '—',
              },
              {
                key: 'desc',
                header: 'Description',
                className: 'min-w-[10rem] w-full',
                render: (row) => (
                  <span className="line-clamp-2">{row.description ?? row.type}</span>
                ),
              },
              {
                key: 'amount',
                header: 'Amount',
                className: 'whitespace-nowrap text-right',
                render: (row) => (
                  <span
                    className={
                      row.amount < 0
                        ? 'font-semibold text-admin-error'
                        : 'font-semibold text-admin-on-positive'
                    }
                  >
                    {row.amount < 0 ? 'Debit ' : 'Credit '}
                    {formatCurrencyINR(Math.abs(row.amount))}
                  </span>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                className: 'whitespace-nowrap',
                render: (row) => (
                  <StatusBadge
                    label={row.status}
                    tone={row.status === 'Success' ? 'success' : 'warning'}
                  />
                ),
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="Transaction receipt"
          hasSelection={Boolean(selected)}
          emptyText="No transactions match your filters."
          footer={
            selected ? (
              <PrimaryActionButton
                className="w-full justify-center"
                onClick={() =>
                  downloadTransactionReceipt(
                    {
                      id: selected.id,
                      bankId: selected.bankId,
                      bankName: selected.bankName,
                      accountId: selected.accountId,
                      sourceAccount: selected.sourceAccount,
                      destinationAccount: selected.destinationAccount,
                      type: selected.type,
                      amount: selected.amount,
                      date: selected.date,
                      status: selected.status,
                      description: selected.description,
                      customerId: selected.customerId,
                    },
                    {
                      bankName: selected.bankName || bankName,
                      customerName: user?.name,
                    },
                  )
                }
              >
                <Download className="h-4 w-4" />
                Download Receipt
              </PrimaryActionButton>
            ) : null
          }
        >
          {selected ? (
            <>
              <DetailRow label="Txn ID" value={selected.id} />
              <DetailRow label="Account" value={selected.accountLabel} />
              <DetailRow label="Bank" value={selected.bankName || bankName} />
              <DetailRow label="Type" value={selected.type} />
              <DetailRow label="Amount" value={formatCurrencyINR(selected.amount)} />
              <DetailRow label="Balance after" value={formatCurrencyINR(selected.balanceAfter)} />
              <DetailRow label="Status" value={selected.status} />
              <DetailRow label="Description" value={selected.description || '—'} />
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
