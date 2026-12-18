import { useCallback, useEffect, useMemo, useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DataTable } from '@/features/admin/components/DataTable'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import {
  applyLoanRequest,
  fetchMyAccounts,
  fetchMyLoans,
  payLoanEmiRequest,
  type ApiAccount,
  type ApiLoan,
} from '@/services/bankingApi'
import { classNames, formatCurrencyINR } from '@/utils/format'

const SCHEDULED_STATUSES = new Set(['Approved', 'Disbursed', 'Active'])

function isLoanScheduled(loan: ApiLoan) {
  return Boolean(loan.scheduleActive) || SCHEDULED_STATUSES.has(loan.status)
}

function buildEmiSchedule(loan: ApiLoan) {
  if (!isLoanScheduled(loan) || loan.status === 'Closed') return []
  const emi = loan.emi ?? 0
  const outstanding = loan.outstanding ?? loan.amount
  if (!emi || outstanding <= 0) return []

  const monthsLeft = Math.max(1, Math.ceil(outstanding / emi))
  const start = loan.nextEmiDue ? new Date(`${loan.nextEmiDue}T00:00:00`) : new Date()
  if (!loan.nextEmiDue) start.setMonth(start.getMonth() + 1)

  return Array.from({ length: Math.min(monthsLeft, 12) }, (_, i) => {
    const due = new Date(start)
    due.setMonth(due.getMonth() + i)
    const isLast = i === monthsLeft - 1 || i === 11
    const amount =
      isLast && i === monthsLeft - 1 ? outstanding - emi * Math.max(monthsLeft - 1, 0) : emi
    return {
      id: `${loan.id}-emi-${i + 1}`,
      due: due.toISOString().slice(0, 10),
      amount: Math.max(amount, 0),
      status: i === 0 ? 'Due' : 'Upcoming',
    }
  })
}

export function CustomerLoansPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<ApiLoan[]>([])
  const [accounts, setAccounts] = useState<ApiAccount[]>([])
  const [form, setForm] = useState({ category: 'Personal Loan', amount: '100000' })
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [paying, setPaying] = useState(false)
  const [selectedLoanId, setSelectedLoanId] = useState('')
  const [payAccountId, setPayAccountId] = useState('')

  const reload = useCallback(async () => {
    const [loans, accs] = await Promise.all([fetchMyLoans(), fetchMyAccounts()])
    setItems(loans)
    const activeAccounts = accs.filter((a) => a.status === 'Active')
    setAccounts(activeAccounts)
    setSelectedLoanId((prev) => prev || loans[0]?.id || '')
    setPayAccountId((prev) =>
      prev && activeAccounts.some((a) => a.id === prev) ? prev : activeAccounts[0]?.id || '',
    )
  }, [])

  useEffect(() => {
    if (!user) return
    void reload().catch((err) =>
      setError(err instanceof Error ? err.message : 'Could not load loans.'),
    )
  }, [user?.id, reload])

  const selected = items.find((l) => l.id === selectedLoanId) ?? items[0]
  const scheduled = selected ? isLoanScheduled(selected) : false
  const schedule = useMemo(
    () => (selected && scheduled ? buildEmiSchedule(selected) : []),
    [selected, scheduled],
  )
  const nextDueAmount = schedule[0]?.amount ?? selected?.emi ?? 0

  const submit = async () => {
    setError('')
    setNotice(null)
    const amount = Number(form.amount)
    if (!amount) {
      setError('Enter a valid amount.')
      return
    }
    setLoading(true)
    try {
      const loan = await applyLoanRequest({ category: form.category, amountRupees: amount })
      setNotice(
        `Application ${loan.id.slice(-8)} submitted — EMI will be scheduled after branch approval.`,
      )
      await reload()
      setSelectedLoanId(loan.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit loan.')
    } finally {
      setLoading(false)
    }
  }

  const payEmi = async () => {
    if (!selected) return
    setError('')
    setNotice(null)
    if (!scheduled) {
      setError('EMI can be paid only after the loan is approved and scheduled.')
      return
    }
    if (!payAccountId) {
      setError('Select an account to debit for this EMI.')
      return
    }
    setPaying(true)
    try {
      const result = await payLoanEmiRequest(selected.id, payAccountId)
      setNotice(
        `EMI of ${formatCurrencyINR(result.payment.amount)} paid from ${result.payment.maskedNumber}. Outstanding ${formatCurrencyINR(result.payment.outstanding)}.`,
      )
      await reload()
      setSelectedLoanId(result.loan.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not pay EMI.')
    } finally {
      setPaying(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Loans"
        subtitle="Apply for a loan, wait for branch approval, then pay scheduled EMIs from your accounts."
      />

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {notice}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {['Personal Loan', 'Home Loan', 'Education Loan', 'Vehicle Loan'].map((type) => (
          <ModuleCard key={type}>
            <p className="font-semibold text-admin-on-surface">{type}</p>
            <p className="mt-2 text-sm text-admin-on-surface-variant">
              Eligible up to {formatCurrencyINR(500000)}
            </p>
          </ModuleCard>
        ))}
      </div>

      <ModuleCard>
        <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Apply for Loan</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <select
            value={form.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
            className="rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5 text-sm"
          >
            <option>Personal Loan</option>
            <option>Home Loan</option>
            <option>Education Loan</option>
            <option>Vehicle Loan</option>
          </select>
          <input
            value={form.amount}
            onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
            className="rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5 text-sm"
          />
        </div>
        <p className="mt-3 text-xs text-admin-on-surface-variant">
          EMI is estimated at apply time and only scheduled after your branch manager approves the
          loan.
        </p>
        <PrimaryActionButton className="mt-4" disabled={loading} onClick={() => void submit()}>
          {loading ? 'Submitting…' : 'Submit Application'}
        </PrimaryActionButton>
      </ModuleCard>

      <ModuleCard>
        <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Existing Loans</h2>
        <DataTable
          rows={items}
          rowKey={(row) => row.id}
          selectedKey={selected?.id}
          onRowClick={(row) => setSelectedLoanId(row.id)}
          emptyMessage="No loan applications yet."
          columns={[
            { key: 'id', header: 'Loan ID', render: (row) => row.id.slice(-8) },
            { key: 'category', header: 'Type', render: (row) => row.category },
            { key: 'amount', header: 'Amount', render: (row) => formatCurrencyINR(row.amount) },
            {
              key: 'outstanding',
              header: 'Outstanding',
              render: (row) =>
                isLoanScheduled(row) || row.status === 'Closed'
                  ? formatCurrencyINR(row.outstanding ?? 0)
                  : '—',
            },
            {
              key: 'emi',
              header: 'EMI',
              render: (row) =>
                isLoanScheduled(row) || row.status === 'Closed'
                  ? formatCurrencyINR(row.emi ?? 0)
                  : formatCurrencyINR(row.estimatedEmi ?? row.emi ?? 0) + ' est.',
            },
            {
              key: 'status',
              header: 'Status',
              render: (row) => {
                const label =
                  row.status === 'Submitted'
                    ? 'Under review'
                    : row.status === 'Escalated'
                      ? 'Escalated to admin'
                      : row.status === 'Pending Documents'
                        ? 'Pending documents'
                        : row.status
                return (
                  <StatusBadge
                    label={label}
                    tone={
                      row.status === 'Approved' ||
                      row.status === 'Active' ||
                      row.status === 'Disbursed'
                        ? 'success'
                        : row.status === 'Closed'
                          ? 'neutral'
                          : row.status === 'Rejected'
                            ? 'danger'
                            : 'warning'
                    }
                  />
                )
              },
            },
          ]}
        />
      </ModuleCard>

      {selected ? (
        <div className="grid min-w-0 items-start gap-4 xl:grid-cols-2">
          <ModuleCard className="min-w-0">
            <h2 className="mb-3 text-lg font-bold text-admin-on-surface">
              EMI schedule · {selected.id.slice(-8)}
            </h2>
            {scheduled ? (
              <>
                <p className="mb-3 text-sm text-admin-on-surface-variant">
                  Rate {selected.interestRate}% · Next EMI{' '}
                  {formatCurrencyINR(nextDueAmount)}
                  {selected.nextEmiDue ? ` · Due ${selected.nextEmiDue}` : ''}
                  {selected.emisPaid ? ` · ${selected.emisPaid} paid` : ''}
                </p>
                {schedule.length === 0 ? (
                  <p className="text-sm text-admin-on-surface-variant">
                    Loan is fully repaid. No further EMI installments.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {schedule.map((row) => (
                      <div
                        key={row.id}
                        className="flex items-center justify-between rounded-xl border border-admin-outline-variant px-3 py-2.5 text-sm"
                      >
                        <div>
                          <p className="font-medium">{row.due}</p>
                          <p className="text-xs text-admin-on-surface-variant">{row.status}</p>
                        </div>
                        <p className="font-semibold tabular-nums">
                          {formatCurrencyINR(row.amount)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-admin-on-surface-variant">
                EMI schedule starts after this loan is <strong>Approved</strong> by your branch
                manager. Current status: <strong>{selected.status}</strong>
                {selected.estimatedEmi
                  ? ` · Estimated EMI ${formatCurrencyINR(selected.estimatedEmi)}`
                  : ''}
                .
              </p>
            )}
          </ModuleCard>

          <ModuleCard>
            <h2 className="mb-3 text-lg font-bold text-admin-on-surface">Pay EMI</h2>
            {scheduled && selected.status !== 'Closed' ? (
              <div className="space-y-3">
                <p className="text-sm text-admin-on-surface-variant">
                  Debit the due EMI from one of your active accounts. Outstanding after approval:{' '}
                  {formatCurrencyINR(selected.outstanding ?? 0)}.
                </p>
                <label className="block text-sm">
                  <span className="mb-1.5 block text-admin-on-surface-variant">Debit account</span>
                  <select
                    value={payAccountId}
                    onChange={(e) => setPayAccountId(e.target.value)}
                    className="w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5"
                  >
                    {accounts.length === 0 ? (
                      <option value="">No active accounts</option>
                    ) : (
                      accounts.map((account) => (
                        <option key={account.id} value={account.id}>
                          {account.type} · {account.maskedNumber} ·{' '}
                          {formatCurrencyINR(account.balance)}
                        </option>
                      ))
                    )}
                  </select>
                </label>
                <div className="rounded-xl bg-admin-surface-low px-3 py-2.5 text-sm">
                  <p>
                    Amount due:{' '}
                    <strong className="tabular-nums">{formatCurrencyINR(nextDueAmount)}</strong>
                  </p>
                  <p className="mt-1 text-admin-on-surface-variant">
                    Status: <strong>{selected.status}</strong>
                  </p>
                </div>
                <PrimaryActionButton
                  disabled={paying || accounts.length === 0 || nextDueAmount <= 0}
                  onClick={() => void payEmi()}
                  className={classNames(paying ? 'opacity-70' : '')}
                >
                  {paying ? 'Paying EMI…' : `Pay EMI ${formatCurrencyINR(nextDueAmount)}`}
                </PrimaryActionButton>
              </div>
            ) : selected.status === 'Closed' ? (
              <p className="text-sm text-admin-on-surface-variant">
                This loan is closed. No further EMI payments are due.
              </p>
            ) : (
              <p className="text-sm text-admin-on-surface-variant">
                Pay EMI unlocks after approval. You have {accounts.length} active account
                {accounts.length === 1 ? '' : 's'} ready for debit once the schedule starts.
              </p>
            )}
          </ModuleCard>
        </div>
      ) : null}
    </div>
  )
}
