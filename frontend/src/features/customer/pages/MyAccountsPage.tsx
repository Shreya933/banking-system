import { useEffect, useState } from 'react'
import { Download, Eye, EyeOff } from 'lucide-react'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useMembership } from '@/features/platform/hooks/useMembership'
import {
  fetchAccountTransactions,
  fetchMyAccounts,
  type ApiAccount,
  type ApiTransaction,
} from '@/services/bankingApi'
import { classNames, formatCurrencyINR } from '@/utils/format'
import { downloadLedgerStatement } from '@/utils/statementDownload'

export function MyAccountsPage() {
  const { user } = useAuth()
  const { bankName, branchName, brand } = useMembership()
  const [accounts, setAccounts] = useState<ApiAccount[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [txns, setTxns] = useState<ApiTransaction[]>([])
  const [hideBalances, setHideBalances] = useState(false)
  const [error, setError] = useState('')

  const selected = accounts.find((a) => a.id === selectedId) ?? accounts[0]

  useEffect(() => {
    void fetchMyAccounts()
      .then((rows) => {
        setAccounts(rows)
        setSelectedId(rows[0]?.id ?? null)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load accounts.'))
  }, [user?.id])

  useEffect(() => {
    if (!selected?.id) {
      setTxns([])
      return
    }
    void fetchAccountTransactions(selected.id)
      .then(setTxns)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load transactions.'))
  }, [selected?.id])

  const showBal = (value: number) => (hideBalances ? '••••••' : formatCurrencyINR(value))

  return (
    <div className="flex flex-col gap-5">
      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      <ModuleCard className="!py-4">
        <p className="text-xs font-semibold tracking-wide text-admin-on-surface-variant uppercase">
          Your bank membership
        </p>
        <p className="mt-1 text-lg font-bold" style={{ color: brand.primary }}>
          {bankName}
        </p>
        <p className="text-sm text-admin-on-surface-variant">
          Home branch: {branchName}. Requests (KYC, high-value transfers) go to this branch manager.
        </p>
      </ModuleCard>

      {accounts.length === 0 ? (
        <ModuleCard>
          <h2 className="text-lg font-bold text-admin-on-surface">No accounts yet</h2>
          <p className="mt-2 text-sm text-admin-on-surface-variant">
            After your {bankName} branch manager approves KYC, three accounts (Savings, Current,
            Salary) are opened and appear here.
          </p>
        </ModuleCard>
      ) : (
        <>
          <div className="flex justify-end">
            <PrimaryActionButton
              toneClassName="border border-admin-outline-variant bg-admin-surface-lowest text-admin-on-surface hover:bg-admin-surface-low shadow-none"
              onClick={() => setHideBalances((v) => !v)}
            >
              {hideBalances ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              {hideBalances ? 'Show balances' : 'Hide balances'}
            </PrimaryActionButton>
          </div>

          <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
            <div className="space-y-3">
              {accounts.map((account) => (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => setSelectedId(account.id)}
                  className={classNames(
                    'w-full rounded-2xl border px-4 py-4 text-left transition',
                    selected?.id === account.id
                      ? 'border-deep-teal bg-admin-secondary-container/40'
                      : 'border-admin-outline-variant bg-admin-surface-lowest hover:bg-admin-surface-low',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-admin-on-surface">{account.type}</p>
                      <p className="mt-1 text-xs font-medium" style={{ color: brand.primary }}>
                        {account.bankName || bankName}
                      </p>
                      <p className="mt-1 font-mono text-sm text-admin-on-surface-variant">
                        {account.accountNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-admin-on-surface-variant">
                        Masked {account.maskedNumber}
                      </p>
                    </div>
                    <StatusBadge
                      label={account.status}
                      tone={account.status === 'Active' ? 'success' : 'neutral'}
                    />
                  </div>
                  <p className="mt-3 text-2xl font-bold tabular-nums">{showBal(account.balance)}</p>
                </button>
              ))}
            </div>

            <ModuleCard>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-admin-on-surface">Recent ledger</h2>
                  {selected ? (
                    <p className="mt-1 text-xs text-admin-on-surface-variant">
                      Account {selected.accountNumber}
                    </p>
                  ) : null}
                </div>
                {selected ? (
                  <PrimaryActionButton
                    onClick={() =>
                      downloadLedgerStatement({
                        bankName: selected.bankName || bankName,
                        branchName,
                        accountLabel: `${selected.accountNumber} (${selected.type})`,
                        accountId: selected.id,
                        status: selected.status,
                        balance: selected.balance,
                        rows: txns.map((t) => ({
                          id: t.id,
                          date: t.createdAt?.slice(0, 10),
                          type: t.type,
                          description: t.description,
                          amount: t.amount,
                          status: t.status,
                        })),
                      })
                    }
                  >
                    <Download className="h-4 w-4" />
                    Download statement
                  </PrimaryActionButton>
                ) : null}
              </div>
              <div className="mt-4 space-y-2">
                {txns.length === 0 ? (
                  <p className="text-sm text-admin-on-surface-variant">No transactions yet.</p>
                ) : (
                  txns.slice(0, 12).map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-admin-outline-variant px-3 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-semibold">{t.type}</p>
                        <p className="text-xs text-admin-on-surface-variant">{t.description}</p>
                      </div>
                      <p
                        className={classNames(
                          'text-sm font-bold tabular-nums',
                          t.amount < 0 ? 'text-rose-700' : 'text-emerald-700',
                        )}
                      >
                        {showBal(t.amount)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </ModuleCard>
          </div>
        </>
      )}
    </div>
  )
}
