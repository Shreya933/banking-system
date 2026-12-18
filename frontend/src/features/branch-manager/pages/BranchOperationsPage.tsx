import { useEffect, useMemo, useState } from 'react'
import { Download, Landmark, Users, Wallet } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { DataTable } from '@/features/admin/components/DataTable'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useMembership } from '@/features/platform/hooks/useMembership'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import {
  closeDayCash,
  getBranchCustomer360,
  getDayCashSnapshot,
  getOrOpenDayCashSession,
  postCounterTransaction,
  setDayOpeningCash,
} from '@/services/platformApi'
import type { CounterSlip } from '@/types'
import { classNames, formatCurrencyINR } from '@/utils/format'
import { downloadCounterSlip, downloadDayEndReport } from '@/utils/statementDownload'

type Tab = 'counter' | 'cash' | 'customer360' | 'dayend'

export function BranchOperationsPage() {
  const { user } = useAuth()
  const { data, revisedAt } = usePlatform()
  const { bank, branch, bankName, branchName } = useMembership()

  const cash = useMemo(() => getDayCashSnapshot(user), [user, revisedAt, data.dayCashSessions, data.counterSlips])
  const session = cash.session
  const expectedClosing = cash.expectedClosing

  const [tab, setTab] = useState<Tab>('counter')
  const [notice, setNotice] = useState<string | null>(null)
  const [lastSlip, setLastSlip] = useState<CounterSlip | null>(null)

  const branchAccounts = useMemo(
    () => data.accounts.filter((a) => a.status === 'Active'),
    [data.accounts],
  )
  const customers = useMemo(
    () => data.users.filter((u) => u.role.toLowerCase().includes('customer')),
    [data.users],
  )
  const customersWithAccounts = useMemo(() => {
    const names = new Set(branchAccounts.map((a) => a.customer))
    const fromUsers = customers.filter((c) =>
      branchAccounts.some(
        (a) =>
          a.customer === c.name ||
          a.customerId === c.id ||
          (c.email === 'rahul.sharma@novabank.com' && a.customerId === 'CUS-RAHUL') ||
          (c.email === 'anita.desai@novabank.com' && a.customerId === 'CUS-ANITA'),
      ),
    )
    const orphanNames = [...names].filter((name) => !fromUsers.some((c) => c.name === name))
    return {
      rows: fromUsers,
      orphanAccountHolders: orphanNames,
    }
  }, [branchAccounts, customers])

  const [counterCustomerKey, setCounterCustomerKey] = useState('')
  const [accountId, setAccountId] = useState('')
  const [counterType, setCounterType] = useState<'Deposit' | 'Withdrawal'>('Deposit')
  const [amount, setAmount] = useState('5000')
  const [remarks, setRemarks] = useState('')
  const [openingInput, setOpeningInput] = useState(String(session?.openingCash ?? 500000))
  const [closeNotes, setCloseNotes] = useState('')

  const [customerId, setCustomerId] = useState('')
  const [customerSearch, setCustomerSearch] = useState('')

  const filteredCustomers = useMemo(
    () =>
      customers.filter((c) =>
        `${c.name} ${c.email} ${c.id}`.toLowerCase().includes(customerSearch.toLowerCase()),
      ),
    [customers, customerSearch],
  )

  const counterCustomerOptions = useMemo(() => {
    const options = customersWithAccounts.rows.map((c) => ({
      key: c.id,
      label: `${c.name} · ${c.email}`,
      name: c.name,
      id: c.id,
      email: c.email,
    }))
    customersWithAccounts.orphanAccountHolders.forEach((name) => {
      options.push({
        key: `name:${name}`,
        label: name,
        name,
        id: '',
        email: '',
      })
    })
    return options
  }, [customersWithAccounts])

  const accountsForCounterCustomer = useMemo(() => {
    if (!counterCustomerKey) return branchAccounts
    const selected = counterCustomerOptions.find((o) => o.key === counterCustomerKey)
    if (!selected) return branchAccounts
    return branchAccounts.filter(
      (a) =>
        a.customer === selected.name ||
        a.customerId === selected.id ||
        (selected.email === 'rahul.sharma@novabank.com' && a.customerId === 'CUS-RAHUL') ||
        (selected.email === 'anita.desai@novabank.com' && a.customerId === 'CUS-ANITA'),
    )
  }, [branchAccounts, counterCustomerKey, counterCustomerOptions])

  useEffect(() => {
    if (!counterCustomerKey && counterCustomerOptions[0]) {
      setCounterCustomerKey(counterCustomerOptions[0].key)
    }
  }, [counterCustomerKey, counterCustomerOptions])

  useEffect(() => {
    if (
      !accountId ||
      !accountsForCounterCustomer.some((a) => a.id === accountId)
    ) {
      setAccountId(accountsForCounterCustomer[0]?.id ?? '')
    }
  }, [accountId, accountsForCounterCustomer])

  useEffect(() => {
    if (!customerId && filteredCustomers[0]) {
      setCustomerId(filteredCustomers[0].id)
    }
  }, [customerId, filteredCustomers])

  const selectedCustomerId = customerId || filteredCustomers[0]?.id || ''
  const c360 = user && selectedCustomerId ? getBranchCustomer360(user, selectedCustomerId) : null
  const profile = c360 && c360.success ? c360.data : null
  const resolvedAccountId = accountId || accountsForCounterCustomer[0]?.id || ''

  const pendingKyc = data.kycRequests.filter((k) => k.status === 'Pending').length
  const openTickets = data.complaints.filter(
    (c) => c.status === 'Open' || c.status === 'In Progress',
  ).length

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Branch Operations"
        subtitle="Counter, day cash, customer 360, and day-end close for your assigned branch."
      />

      <ModuleStatCards
        stats={[
          {
            label: 'Opening cash',
            value: formatCurrencyINR(session?.openingCash ?? 0),
            hint: session?.status ?? '—',
            icon: <Wallet className="h-5 w-5" />,
          },
          {
            label: 'Counter in',
            value: formatCurrencyINR(session?.counterDeposits ?? 0),
            hint: 'Deposits today',
            icon: <Landmark className="h-5 w-5" />,
          },
          {
            label: 'Counter out',
            value: formatCurrencyINR(session?.counterWithdrawals ?? 0),
            hint: 'Withdrawals today',
            icon: <Landmark className="h-5 w-5" />,
          },
          {
            label: 'Expected close',
            value: formatCurrencyINR(expectedClosing),
            hint: `${cash.slipsToday.length} slips`,
            icon: <Users className="h-5 w-5" />,
          },
        ]}
      />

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
            ['counter', 'Counter'],
            ['cash', 'Day cash'],
            ['customer360', 'Customer 360'],
            ['dayend', 'Day-end'],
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
          </button>
        ))}
      </div>

      {tab === 'counter' ? (
        <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(280px,340px)]">
          <ModuleCard className="min-w-0">
            <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Counter deposit / withdrawal</h2>
            {!session ? (
              <div className="rounded-xl border border-admin-outline-variant bg-admin-surface-low px-4 py-3 text-sm">
                <p className="mb-3 text-admin-on-surface-variant">
                  Open today&apos;s cash drawer before posting counter transactions.
                </p>
                <PrimaryActionButton
                  onClick={() => {
                    if (!user) return
                    setNotice(getOrOpenDayCashSession(user).message)
                  }}
                >
                  Open day cash
                </PrimaryActionButton>
              </div>
            ) : session.status === 'Closed' ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                Day cash is closed. Counter posting is locked until the next business day.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm sm:col-span-2">
                  <span className="mb-1.5 block text-admin-on-surface-variant">Customer</span>
                  <select
                    value={counterCustomerKey}
                    onChange={(e) => {
                      setCounterCustomerKey(e.target.value)
                      setAccountId('')
                    }}
                    className="w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5"
                  >
                    {counterCustomerOptions.length === 0 ? (
                      <option value="">No customers with active accounts in this branch</option>
                    ) : (
                      counterCustomerOptions.map((option) => (
                        <option key={option.key} value={option.key}>
                          {option.label}
                        </option>
                      ))
                    )}
                  </select>
                </label>
                <label className="text-sm sm:col-span-2">
                  <span className="mb-1.5 block text-admin-on-surface-variant">Customer account</span>
                  <select
                    value={resolvedAccountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    disabled={accountsForCounterCustomer.length === 0}
                    className="w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5 disabled:opacity-60"
                  >
                    {accountsForCounterCustomer.length === 0 ? (
                      <option value="">No active accounts for this customer</option>
                    ) : (
                      accountsForCounterCustomer.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.type} · {a.maskedNumber} · {formatCurrencyINR(a.balance)}
                        </option>
                      ))
                    )}
                  </select>
                  <span className="mt-1 block text-xs text-admin-on-surface-variant">
                    {bankName} · {branchName} · {branchAccounts.length} active account
                    {branchAccounts.length === 1 ? '' : 's'} in branch
                  </span>
                </label>
                <div className="flex gap-2 sm:col-span-2">
                  {(['Deposit', 'Withdrawal'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCounterType(t)}
                      className={classNames(
                        'rounded-full px-4 py-2 text-sm font-semibold',
                        counterType === t
                          ? 'bg-deep-teal text-white'
                          : 'border border-admin-outline-variant',
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <label className="text-sm">
                  <span className="mb-1.5 block text-admin-on-surface-variant">Amount</span>
                  <input
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5"
                  />
                </label>
                <label className="text-sm">
                  <span className="mb-1.5 block text-admin-on-surface-variant">Remarks</span>
                  <input
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5"
                  />
                </label>
                <PrimaryActionButton
                  className="sm:col-span-2"
                  onClick={() => {
                    if (!user) return
                    const value = Number(amount)
                    if (!resolvedAccountId) {
                      setNotice('Select a customer account before posting.')
                      return
                    }
                    const result = postCounterTransaction(user, {
                      accountId: resolvedAccountId,
                      type: counterType,
                      amount: value,
                      remarks,
                    })
                    setNotice(result.message)
                    if (result.success) {
                      setLastSlip(result.data.slip)
                      setRemarks('')
                    }
                  }}
                >
                  Post {counterType.toLowerCase()} &amp; print slip
                </PrimaryActionButton>
              </div>
            )}

            <h3 className="mt-6 mb-3 text-base font-bold text-admin-on-surface">Today&apos;s slips</h3>
            <DataTable
              rows={cash.slipsToday}
              rowKey={(row) => row.id}
              emptyMessage="No counter slips yet today."
              columns={[
                { key: 'id', header: 'Slip', render: (row) => row.id },
                { key: 'type', header: 'Type', render: (row) => row.type },
                { key: 'customer', header: 'Customer', render: (row) => row.customerName },
                {
                  key: 'amount',
                  header: 'Amount',
                  render: (row) => formatCurrencyINR(row.amount),
                },
                {
                  key: 'actions',
                  header: '',
                  render: (row) => (
                    <button
                      type="button"
                      className="text-xs font-semibold text-deep-teal underline"
                      onClick={() => downloadCounterSlip(row, branch?.name)}
                    >
                      Download
                    </button>
                  ),
                },
              ]}
            />
          </ModuleCard>

          <DetailPanel
            title="Last slip"
            hasSelection={Boolean(lastSlip)}
            emptyText="Post a counter transaction to generate a slip."
            footer={
              lastSlip ? (
                <PrimaryActionButton
                  className="w-full justify-center"
                  onClick={() => downloadCounterSlip(lastSlip, branch?.name)}
                >
                  <Download className="h-4 w-4" />
                  Download slip
                </PrimaryActionButton>
              ) : null
            }
          >
            {lastSlip ? (
              <>
                <DetailRow label="Bank" value={lastSlip.bankName ?? lastSlip.bankId} />
                <DetailRow
                  label="Branch"
                  value={
                    lastSlip.branchCode
                      ? `${lastSlip.branchName ?? branch?.name ?? lastSlip.branchId} (${lastSlip.branchCode})`
                      : lastSlip.branchName ?? branch?.name ?? lastSlip.branchId
                  }
                />
                <DetailRow label="Slip" value={lastSlip.id} />
                <DetailRow label="Txn" value={lastSlip.txnId} />
                <DetailRow label="Type" value={lastSlip.type} />
                <DetailRow label="Amount" value={formatCurrencyINR(lastSlip.amount)} />
                <DetailRow label="Customer" value={`${lastSlip.customerName} (${lastSlip.customerId})`} />
                <DetailRow
                  label="Account"
                  value={`${lastSlip.accountMasked}${lastSlip.accountType ? ` · ${lastSlip.accountType}` : ''}`}
                />
                {lastSlip.balanceAfter != null ? (
                  <DetailRow
                    label="Balance after"
                    value={formatCurrencyINR(lastSlip.balanceAfter)}
                  />
                ) : null}
                <DetailRow label="Teller" value={lastSlip.tellerName} />
                <DetailRow label="Time" value={lastSlip.createdAt} />
                <DetailRow label="Remarks" value={lastSlip.remarks?.trim() || '—'} />
              </>
            ) : null}
          </DetailPanel>
        </div>
      ) : null}

      {tab === 'cash' ? (
        <div className="grid gap-4 xl:grid-cols-2">
          <ModuleCard>
            <h2 className="mb-3 text-lg font-bold text-admin-on-surface">Day cash position</h2>
            <div className="space-y-2 text-sm">
              <DetailRow label="Session" value={session?.id ?? '—'} />
              <DetailRow label="Date" value={session?.date ?? '—'} />
              <DetailRow
                label="Status"
                value={
                  <StatusBadge
                    label={session?.status ?? '—'}
                    tone={session?.status === 'Open' ? 'success' : 'neutral'}
                  />
                }
              />
              <DetailRow
                label="Opening"
                value={formatCurrencyINR(session?.openingCash ?? 0)}
              />
              <DetailRow
                label="Deposits in"
                value={formatCurrencyINR(session?.counterDeposits ?? 0)}
              />
              <DetailRow
                label="Withdrawals out"
                value={formatCurrencyINR(session?.counterWithdrawals ?? 0)}
              />
              <DetailRow label="Expected closing" value={formatCurrencyINR(expectedClosing)} />
            </div>
          </ModuleCard>
          <ModuleCard>
            <h2 className="mb-3 text-lg font-bold text-admin-on-surface">Set opening cash</h2>
            <p className="mb-3 text-sm text-admin-on-surface-variant">
              Allowed only while the day is open and before the first counter slip.
            </p>
            {!session ? (
              <PrimaryActionButton
                onClick={() => {
                  if (!user) return
                  setNotice(getOrOpenDayCashSession(user).message)
                }}
              >
                Open day cash first
              </PrimaryActionButton>
            ) : (
              <>
                <input
                  value={openingInput}
                  onChange={(e) => setOpeningInput(e.target.value)}
                  className="mb-3 w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5 text-sm"
                />
                <PrimaryActionButton
                  onClick={() => {
                    if (!user) return
                    const result = setDayOpeningCash(user, Number(openingInput))
                    setNotice(result.message)
                  }}
                >
                  Save opening cash
                </PrimaryActionButton>
              </>
            )}
          </ModuleCard>
        </div>
      ) : null}

      {tab === 'customer360' ? (
        <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <ModuleCard className="min-w-0">
            <h2 className="mb-3 text-lg font-bold text-admin-on-surface">Branch customers</h2>
            <input
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder="Search name, email, ID"
              className="mb-3 h-10 w-full rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-3.5 text-sm"
            />
            <DataTable
              rows={filteredCustomers}
              rowKey={(row) => row.id}
              selectedKey={selectedCustomerId}
              onRowClick={(row) => setCustomerId(row.id)}
              columns={[
                { key: 'id', header: 'ID', render: (row) => row.id },
                { key: 'name', header: 'Name', render: (row) => row.name },
                { key: 'email', header: 'Email', render: (row) => row.email },
                {
                  key: 'status',
                  header: 'Status',
                  render: (row) => (
                    <StatusBadge
                      label={row.status}
                      tone={row.status === 'Active' ? 'success' : 'warning'}
                    />
                  ),
                },
              ]}
            />
          </ModuleCard>

          <ModuleCard className="min-w-0">
            <h2 className="mb-3 text-lg font-bold text-admin-on-surface">Customer 360</h2>
            {!profile ? (
              <p className="text-sm text-admin-on-surface-variant">
                {c360 && !c360.success ? c360.message : 'Select a customer.'}
              </p>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl bg-admin-surface-low px-3 py-3 text-sm">
                  <p className="font-semibold text-admin-on-surface">{profile.user.name}</p>
                  <p className="text-admin-on-surface-variant">
                    {profile.user.email} · {profile.user.id}
                  </p>
                  <div className="mt-2">
                    <StatusBadge
                      label={profile.user.status}
                      tone={profile.user.status === 'Active' ? 'success' : 'warning'}
                    />
                  </div>
                </div>

                <section>
                  <h3 className="mb-2 text-sm font-bold">Accounts</h3>
                  {profile.accounts.length === 0 ? (
                    <p className="text-xs text-admin-on-surface-variant">No accounts</p>
                  ) : (
                    profile.accounts.map((a) => (
                      <div
                        key={a.id}
                        className="mb-2 rounded-xl border border-admin-outline-variant px-3 py-2 text-sm"
                      >
                        {a.type} · {a.maskedNumber} · {formatCurrencyINR(a.balance)} · {a.status}
                      </div>
                    ))
                  )}
                </section>

                <section>
                  <h3 className="mb-2 text-sm font-bold">KYC</h3>
                  {profile.kyc.length === 0 ? (
                    <p className="text-xs text-admin-on-surface-variant">No KYC records</p>
                  ) : (
                    profile.kyc.map((k) => (
                      <div key={k.id} className="mb-2 text-sm">
                        {k.id} · {k.document} ·{' '}
                        <StatusBadge
                          label={k.status}
                          tone={k.status === 'Approved' ? 'success' : 'warning'}
                        />
                      </div>
                    ))
                  )}
                </section>

                <section>
                  <h3 className="mb-2 text-sm font-bold">Cards</h3>
                  {profile.cards.length === 0 ? (
                    <p className="text-xs text-admin-on-surface-variant">No cards</p>
                  ) : (
                    profile.cards.map((c) => (
                      <div key={c.id} className="mb-2 text-sm">
                        {c.type} ****{c.last4} · {c.status}
                      </div>
                    ))
                  )}
                </section>

                <section>
                  <h3 className="mb-2 text-sm font-bold">Loans</h3>
                  {profile.loans.length === 0 ? (
                    <p className="text-xs text-admin-on-surface-variant">No loans</p>
                  ) : (
                    profile.loans.map((l) => (
                      <div key={l.id} className="mb-2 text-sm">
                        {l.id} · {l.category} · {formatCurrencyINR(l.amount)} · {l.status}
                      </div>
                    ))
                  )}
                </section>

                <section>
                  <h3 className="mb-2 text-sm font-bold">Tickets</h3>
                  {profile.tickets.length === 0 ? (
                    <p className="text-xs text-admin-on-surface-variant">No tickets</p>
                  ) : (
                    profile.tickets.map((t) => (
                      <div key={t.id} className="mb-2 text-sm">
                        {t.id} · {t.subject} · {t.status}
                      </div>
                    ))
                  )}
                </section>

                <section>
                  <h3 className="mb-2 text-sm font-bold">Recent transactions</h3>
                  {profile.recentTxns.length === 0 ? (
                    <p className="text-xs text-admin-on-surface-variant">No transactions</p>
                  ) : (
                    profile.recentTxns.map((t) => (
                      <div key={t.id} className="mb-2 text-sm">
                        {t.date} · {t.id} · {t.description ?? t.type} ·{' '}
                        {formatCurrencyINR(t.amount)}
                      </div>
                    ))
                  )}
                </section>
              </div>
            )}
          </ModuleCard>
        </div>
      ) : null}

      {tab === 'dayend' ? (
        <div className="grid gap-4 xl:grid-cols-2">
          <ModuleCard>
            <h2 className="mb-3 text-lg font-bold text-admin-on-surface">Close day cash</h2>
            <p className="mb-3 text-sm text-admin-on-surface-variant">
              Locks counter posting and records closing cash = opening + deposits − withdrawals.
            </p>
            <textarea
              value={closeNotes}
              onChange={(e) => setCloseNotes(e.target.value)}
              rows={3}
              placeholder="Optional day-end notes"
              className="mb-3 w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2 text-sm"
            />
            <PrimaryActionButton
              onClick={() => {
                if (!user) return
                const result = closeDayCash(user, closeNotes)
                setNotice(result.message)
              }}
            >
              Close day
            </PrimaryActionButton>
            {session?.status === 'Closed' ? (
              <p className="mt-3 text-sm text-admin-on-positive">
                Closed at {session.closedAt} · Closing {formatCurrencyINR(session.closingCash ?? 0)}
              </p>
            ) : null}
          </ModuleCard>

          <ModuleCard>
            <h2 className="mb-3 text-lg font-bold text-admin-on-surface">Export day-end report</h2>
            <p className="mb-3 text-sm text-admin-on-surface-variant">
              Downloads cash position, counter slips, and branch snapshot for {branch?.name}.
            </p>
            <PrimaryActionButton
              onClick={() => {
                if (!session) {
                  setNotice('Open day cash first.')
                  return
                }
                downloadDayEndReport({
                  bankName: bank?.name ?? 'Bank',
                  branchName: branch?.name ?? 'Branch',
                  managerName: user?.name ?? 'Manager',
                  session,
                  slips: cash.slipsToday,
                  staffCount: data.employees.length,
                  customerCount: customers.length,
                  pendingKyc,
                  openTickets,
                })
                setNotice('Day-end report downloaded.')
              }}
            >
              <Download className="h-4 w-4" />
              Download day-end report
            </PrimaryActionButton>
          </ModuleCard>
        </div>
      ) : null}
    </div>
  )
}
