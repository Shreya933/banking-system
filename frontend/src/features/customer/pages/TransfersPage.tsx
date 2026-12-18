import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useMembership } from '@/features/platform/hooks/useMembership'
import {
  confirmTransferOtp,
  fetchMyAccounts,
  fetchMyTransfers,
  fetchTransferDirectory,
  initiateTransfer,
  type ApiAccount,
  type ApiTransfer,
  type ApiTransferDestination,
} from '@/services/bankingApi'
import { formatCurrencyINR } from '@/utils/format'
import { downloadTransferReceipt } from '@/utils/statementDownload'

export function TransfersPage() {
  const { user } = useAuth()
  const { bankName } = useMembership()
  const [accounts, setAccounts] = useState<ApiAccount[]>([])
  const [destinations, setDestinations] = useState<ApiTransferDestination[]>([])
  const [history, setHistory] = useState<ApiTransfer[]>([])
  const [fromId, setFromId] = useState('')
  const [toAccountNumber, setToAccountNumber] = useState('')
  const [amount, setAmount] = useState('1000')
  const [remarks, setRemarks] = useState('')
  const [step, setStep] = useState<'form' | 'otp' | 'done'>('form')
  const [transferId, setTransferId] = useState('')
  const [otp, setOtp] = useState('')
  const [otpHint, setOtpHint] = useState('')
  const [confirmed, setConfirmed] = useState<ApiTransfer | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const reload = async () => {
    const [accs, transfers, directory] = await Promise.all([
      fetchMyAccounts(),
      fetchMyTransfers(),
      fetchTransferDirectory(),
    ])
    setAccounts(accs.filter((a) => a.status === 'Active'))
    setDestinations(directory)
    setHistory(transfers.slice(0, 10))
    if (!fromId && accs[0]) setFromId(accs[0].id)
    if (!toAccountNumber && directory[0]) setToAccountNumber(directory[0].accountNumber)
  }

  useEffect(() => {
    void reload().catch((err) =>
      setError(err instanceof Error ? err.message : 'Could not load accounts.'),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const requestOtp = async () => {
    setError('')
    const value = Number(amount)
    if (!fromId || !toAccountNumber.trim() || !value || value <= 0) {
      setError('Select a source account, a beneficiary customer, and a valid amount.')
      return
    }
    setLoading(true)
    try {
      const result = await initiateTransfer({
        fromAccountId: fromId,
        toAccountNumber: toAccountNumber.trim(),
        amountRupees: value,
        remarks,
        idempotencyKey: crypto.randomUUID(),
      })
      setTransferId(result.transfer.id)
      setOtpHint(result.otpDemo ?? '')
      setOtp(result.otpDemo ?? '')
      setStep('otp')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start transfer.')
    } finally {
      setLoading(false)
    }
  }

  const verifyOtp = async () => {
    setError('')
    if (!transferId || !otp.trim()) {
      setError('Enter the OTP.')
      return
    }
    setLoading(true)
    try {
      const result = await confirmTransferOtp({ transferId, otp: otp.trim() })
      setConfirmed(result)
      setStep('done')
      setRemarks('')
      await reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP confirmation failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Transfers"
        subtitle="Live ledger transfer: confirm → OTP → balances update on both accounts (same bank or cross-bank)."
      />

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      {step === 'done' && confirmed ? (
        <ModuleCard>
          <h2
            className={
              confirmed.status === 'PendingApproval'
                ? 'text-lg font-bold text-amber-800'
                : 'text-lg font-bold text-admin-on-positive'
            }
          >
            {confirmed.status === 'PendingApproval'
              ? 'Transfer pending branch approval'
              : 'Transfer successful'}
          </h2>
          <p className="mt-2 text-sm text-admin-on-surface-variant">
            Reference {confirmed.id}. Amount {formatCurrencyINR(confirmed.amount)}. Status:{' '}
            {confirmed.status}.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <PrimaryActionButton
              onClick={() =>
                downloadTransferReceipt({
                  transferId: confirmed.id,
                  amount: confirmed.amount,
                  status: confirmed.status,
                  fromAccountId: confirmed.fromAccountId,
                  toAccountId: confirmed.toAccountId,
                  bankName,
                  customerName: user?.name,
                  remarks: confirmed.remarks,
                })
              }
            >
              <Download className="h-4 w-4" />
              Download transfer slip
            </PrimaryActionButton>
            <PrimaryActionButton
              toneClassName="border border-admin-outline-variant bg-admin-surface-lowest text-admin-on-surface hover:bg-admin-surface-low shadow-none"
              onClick={() => {
                setStep('form')
                setConfirmed(null)
                setTransferId('')
                setOtp('')
                setOtpHint('')
              }}
            >
              New transfer
            </PrimaryActionButton>
          </div>
        </ModuleCard>
      ) : null}

      {step === 'form' ? (
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Send money</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-admin-on-surface-variant">
                From account ({accounts.length} accounts)
              </span>
              <select
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="w-full rounded-xl border border-admin-outline-variant px-3 py-2.5"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.type} · {a.accountNumber} · {a.bankName || 'Bank'} ·{' '}
                    {formatCurrencyINR(a.balance)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-admin-on-surface-variant">
                To customer account ({destinations.length})
              </span>
              <select
                value={toAccountNumber}
                onChange={(e) => setToAccountNumber(e.target.value)}
                className="w-full rounded-xl border border-admin-outline-variant px-3 py-2.5"
              >
                {destinations.length === 0 ? (
                  <option value="">No other customer accounts available</option>
                ) : (
                  destinations.map((d) => (
                    <option key={d.accountNumber} value={d.accountNumber}>
                      {d.customerName} · {d.bankName || d.bankCode} · {d.type} · {d.accountNumber}
                    </option>
                  ))
                )}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-admin-on-surface-variant">Amount (₹)</span>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                type="number"
                min="1"
                className="w-full rounded-xl border border-admin-outline-variant px-3 py-2.5"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-admin-on-surface-variant">Remarks</span>
              <input
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full rounded-xl border border-admin-outline-variant px-3 py-2.5"
              />
            </label>
          </div>
          <PrimaryActionButton className="mt-4" disabled={loading} onClick={() => void requestOtp()}>
            {loading ? 'Starting…' : 'Continue to OTP'}
          </PrimaryActionButton>
        </ModuleCard>
      ) : null}

      {step === 'otp' ? (
        <ModuleCard>
          <h2 className="mb-2 text-lg font-bold text-admin-on-surface">Confirm with OTP</h2>
          <p className="mb-4 text-sm text-admin-on-surface-variant">
            Enter the 6-digit OTP to post this transfer to the ledger.
            {otpHint ? ` Demo OTP: ${otpHint}` : ''}
          </p>
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
            className="w-full max-w-xs rounded-xl border border-admin-outline-variant px-3 py-2.5 tracking-[0.3em]"
          />
          <div className="mt-4 flex gap-2">
            <PrimaryActionButton disabled={loading} onClick={() => void verifyOtp()}>
              {loading ? 'Posting…' : 'Confirm transfer'}
            </PrimaryActionButton>
            <button
              type="button"
              className="rounded-xl border border-admin-outline-variant px-4 py-2 text-sm font-semibold"
              onClick={() => setStep('form')}
            >
              Back
            </button>
          </div>
        </ModuleCard>
      ) : null}

      <ModuleCard>
        <h2 className="mb-3 text-lg font-bold text-admin-on-surface">Recent transfers</h2>
        <div className="space-y-2">
          {history.length === 0 ? (
            <p className="text-sm text-admin-on-surface-variant">No transfers yet.</p>
          ) : (
            history.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-admin-outline-variant px-3 py-2.5"
              >
                <div>
                  <p className="text-sm font-semibold">{formatCurrencyINR(t.amount)}</p>
                  <p className="text-xs text-admin-on-surface-variant">{t.id}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={t.status}
                    tone={
                      t.status === 'Success'
                        ? 'success'
                        : t.status === 'PendingApproval' || t.status === 'PendingOTP'
                          ? 'warning'
                          : 'neutral'
                    }
                  />
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-deep-teal hover:bg-admin-surface-low"
                    onClick={() =>
                      downloadTransferReceipt({
                        transferId: t.id,
                        amount: t.amount,
                        status: t.status,
                        fromAccountId: t.fromAccountId,
                        toAccountId: t.toAccountId,
                        bankName,
                        customerName: user?.name,
                        remarks: t.remarks,
                      })
                    }
                  >
                    <Download className="h-3.5 w-3.5" />
                    Slip
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </ModuleCard>
    </div>
  )
}
