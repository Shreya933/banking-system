import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  ArrowUpRight,
  ChevronDown,
  CircleHelp,
  CreditCard,
  HandCoins,
  Landmark,
  MoreHorizontal,
  Receipt,
  Search,
  ShieldCheck,
  UserRound,
  Wallet,
  WalletCards,
} from 'lucide-react'
import { StatusBadge } from '@/components/common/StatusBadge'
import { CustomerStatusBanners } from '@/features/customer/components/CustomerStatusBanners'
import {
  accountHighlights,
  spendCategories,
  spendVolumeByYear,
} from '@/features/customer/data/dashboardData'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useMembership } from '@/features/platform/hooks/useMembership'
import {
  fetchDashboard,
  fetchMyAccounts,
  type ApiAccount,
  type ApiCustomerDashboard,
} from '@/services/bankingApi'
import { classNames, formatCurrencyINR } from '@/utils/format'

const MONTH_FILTERS = ['All Months', 'December', 'November', 'October'] as const
const YEARS = ['2026', '2025', '2024'] as const

function monthLabel(date: string) {
  return new Date(date).toLocaleString('en-US', { month: 'long' })
}

function formatDateLabel(date: string) {
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function CustomerDashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { bankName, branchName, brand } = useMembership()
  const [mine, setMine] = useState<ApiAccount[]>([])
  const [dash, setDash] = useState<ApiCustomerDashboard | null>(null)

  const [selectedMonth, setSelectedMonth] = useState<(typeof MONTH_FILTERS)[number]>('All Months')
  const [monthMenuOpen, setMonthMenuOpen] = useState(false)
  const [selectedYear, setSelectedYear] = useState<(typeof YEARS)[number]>('2026')
  const [yearMenuOpen, setYearMenuOpen] = useState(false)
  const [activeBarMonth, setActiveBarMonth] = useState('Dec')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [linkSearchOpen, setLinkSearchOpen] = useState(false)
  const [linkQuery, setLinkQuery] = useState('')
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null)

  const reload = useCallback(async () => {
    const [accounts, dashboard] = await Promise.all([fetchMyAccounts(), fetchDashboard()])
    setMine(accounts)
    if (dashboard.role === 'customer') setDash(dashboard)
  }, [])

  useEffect(() => {
    if (!user) return
    void reload().catch(() => {
      setMine([])
      setDash(null)
    })
  }, [user?.id, reload])

  useEffect(() => {
    const onFocus = () => {
      void reload().catch(() => {})
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [reload])

  const totalBalance = dash?.metrics.totalBalance ?? mine.reduce((sum, a) => sum + a.balance, 0)
  const activeAccounts = dash?.metrics.activeAccounts ?? mine.length

  const volumeBars = spendVolumeByYear[selectedYear] ?? spendVolumeByYear['2026']

  const visibleTransactions = useMemo(() => {
    const rows = dash?.recentTransactions ?? []
    return rows.filter((row) =>
      selectedMonth === 'All Months' ? true : monthLabel(row.date) === selectedMonth,
    )
  }, [selectedMonth, dash?.recentTransactions])

  const moduleShortcuts = (
    [
      { id: 'transfer', label: 'Transfer', path: '/customer/transfers', Icon: ArrowLeftRight },
      { id: 'accounts', label: 'Accounts', path: '/customer/accounts', Icon: Landmark },
      { id: 'loans', label: 'Loans', path: '/customer/loans', Icon: HandCoins },
      { id: 'cards', label: 'Cards', path: '/customer/cards', Icon: CreditCard },
    ] as const
  ).filter((item) =>
    linkQuery.trim() ? item.label.toLowerCase().includes(linkQuery.toLowerCase()) : true,
  )

  return (
    <div className="flex flex-col gap-5">
      <CustomerStatusBanners />

      <section
        className="rounded-2xl border px-5 py-4"
        style={{ borderColor: `${brand.primary}33`, backgroundColor: `${brand.primary}0D` }}
      >
        <p className="text-xs font-semibold tracking-wide text-admin-on-surface-variant uppercase">
          Banking with
        </p>
        <p className="mt-1 text-xl font-bold" style={{ color: brand.primary }}>
          {bankName}
        </p>
        <p className="mt-1 text-sm text-admin-on-surface-variant">
          Branch {dash?.branchName || branchName} · {activeAccounts} live accounts · requests route
          to this bank&apos;s manager
        </p>
      </section>

      {/* Row 1 — KPI cards */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <article className="flex min-h-[148px] flex-col justify-between rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)]">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-admin-on-surface">Available Balance</h3>
              <p className="mt-0.5 text-xs text-admin-on-surface-variant">Across your accounts</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-admin-secondary-container text-admin-primary-container">
              <Wallet className="h-5 w-5" />
            </span>
          </header>
          <p className="mt-4 text-[28px] leading-none font-bold tracking-tight tabular-nums text-admin-on-surface">
            {formatCurrencyINR(totalBalance)}
          </p>
          <footer className="mt-3 flex items-center gap-2">
            <span className="text-xs text-admin-on-surface-variant">
              Live ledger · {dash?.bankName || bankName}
            </span>
          </footer>
        </article>

        <article className="flex min-h-[148px] flex-col justify-between rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)]">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-admin-on-surface">Active Accounts</h3>
              <p className="mt-0.5 text-xs text-admin-on-surface-variant">Linked to your profile</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-admin-positive text-admin-on-positive">
              <Landmark className="h-5 w-5" />
            </span>
          </header>
          <p className="mt-4 text-[28px] leading-none font-bold tracking-tight tabular-nums text-admin-on-surface">
            {activeAccounts}
          </p>
          <footer className="mt-3 flex items-center gap-2">
            <span className="text-xs text-admin-on-surface-variant">
              KYC {dash?.kycStatus ?? '—'}
            </span>
          </footer>
        </article>

        <article className="flex min-h-[148px] flex-col justify-between rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)]">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-admin-on-surface">Loan Book</h3>
              <p className="mt-0.5 text-xs text-admin-on-surface-variant">Approved outstanding</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-admin-secondary-container text-admin-primary-container">
              <HandCoins className="h-5 w-5" />
            </span>
          </header>
          <p className="mt-4 text-[28px] leading-none font-bold tracking-tight tabular-nums text-admin-on-surface">
            {formatCurrencyINR(dash?.metrics.loanBook ?? 0)}
          </p>
          <footer className="mt-3 flex items-center gap-2">
            <span className="text-xs text-admin-on-surface-variant">
              {dash?.metrics.activeLoans ?? 0} active · {dash?.metrics.pendingLoans ?? 0} pending
            </span>
          </footer>
        </article>

        <article className="flex min-h-[148px] flex-col justify-between rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)]">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-admin-on-surface">Pending Transfers</h3>
              <p className="mt-0.5 text-xs text-admin-on-surface-variant">OTP / approval holds</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-admin-error">
              <CreditCard className="h-5 w-5" />
            </span>
          </header>
          <p className="mt-4 text-[28px] leading-none font-bold tracking-tight tabular-nums text-admin-on-surface">
            {dash?.metrics.pendingTransfers ?? 0}
          </p>
          <footer className="mt-3 flex items-center gap-2">
            <span className="text-xs text-admin-on-surface-variant">
              {visibleTransactions.length} recent ledger rows
            </span>
          </footer>
        </article>
      </section>

      {/* Row 2 — Security hero + spend categories */}
      <section
        aria-label="Account overview"
        className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12"
      >
        <div
          className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl p-6 text-white shadow-[0_8px_24px_rgba(15,104,102,0.22)] lg:col-span-7"
          style={{ backgroundColor: brand.primary }}
        >
          <svg
            className="pointer-events-none absolute top-4 right-8 h-40 w-40 opacity-10"
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden
          >
            <path
              d="M15 10H65C78 10 88 20 88 33C88 42 83 49 75 52C83 55 88 62 88 71C88 84 78 94 65 94H15V10Z"
              fill="#FFFFFF"
            />
          </svg>

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">Your Financial Security</h2>
                <span className="rounded-md bg-electric-lime px-2 py-0.5 text-[11px] font-semibold text-admin-on-accent">
                  Protected
                </span>
              </div>
              <p className="mt-1 text-sm text-white/80">
                Bank with confidence at {bankName} · {branchName}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/customer/profile')}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-admin-on-surface shadow-sm transition hover:scale-105"
              aria-label="Open security settings"
            >
              <ShieldCheck className="h-4 w-4" />
            </button>
          </div>

          <div className="relative z-10 mt-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-[family-name:var(--font-admin-mono)] text-base tracking-wide tabular-nums">
                {bankName} · {branchName} · {user?.customerId ?? 'CUS'}
              </p>
              <p className="mt-1 text-sm text-white/75">
                Your money is always protected with layered security controls.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/customer/profile')}
              className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/25"
            >
              Learn More
            </button>
          </div>
        </div>

        <article className="flex min-h-[220px] flex-col justify-between rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)] lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-admin-on-surface">Spending Categories</h2>
              <p className="mt-0.5 text-xs text-admin-on-surface-variant">This month&apos;s mix</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/customer/transactions')}
              className="text-admin-on-surface-variant transition hover:text-admin-primary-container"
              aria-label="Open transactions"
            >
              <Receipt className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 flex flex-1 items-center gap-5">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              {spendCategories.map((category) => {
                const highlighted = activeCategory === category.name
                return (
                  <button
                    key={category.name}
                    type="button"
                    onMouseEnter={() => setActiveCategory(category.name)}
                    onMouseLeave={() => setActiveCategory(null)}
                    onClick={() => navigate('/customer/transactions')}
                    className={classNames(
                      'flex items-center justify-between rounded-lg px-2 py-1.5 text-left transition',
                      highlighted ? 'bg-admin-surface-low' : 'hover:bg-admin-surface-low',
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm text-admin-on-surface-variant">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-admin-on-surface">
                      {category.value}%
                    </span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => navigate('/customer/transactions')}
              aria-label="Spend change +6%"
              className="relative flex h-[108px] w-[108px] shrink-0 items-center justify-center rounded-full transition hover:scale-105"
            >
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden>
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="stroke-chart-bar-track"
                  strokeWidth="5"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="#0F6866"
                  strokeWidth="5"
                  fill="none"
                  strokeDasharray="264"
                  strokeDashoffset="55"
                  strokeLinecap="round"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="32"
                  className="stroke-chart-bar-track"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="32"
                  stroke="#75D013"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray="201"
                  strokeDashoffset="95"
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-sm font-bold tabular-nums text-admin-on-surface">+6%</span>
            </button>
          </div>
        </article>
      </section>

      {/* Row 3 — Transactions + Quick Actions / Volume */}
      <section
        aria-label="Activity and actions"
        className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12"
      >
        <div className="flex min-h-[420px] flex-col rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)] lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-admin-on-surface">Recent Transactions</h2>
            <div className="relative">
              <button
                type="button"
                aria-expanded={monthMenuOpen}
                onClick={() => setMonthMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-3 py-1.5 text-xs font-medium text-admin-on-surface transition hover:bg-admin-surface-low"
              >
                {selectedMonth}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {monthMenuOpen ? (
                <div className="absolute top-9 right-0 z-20 flex w-40 flex-col rounded-xl border border-admin-outline-variant bg-admin-surface-lowest p-1 shadow-lg">
                  {MONTH_FILTERS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setSelectedMonth(m)
                        setMonthMenuOpen(false)
                      }}
                      className={classNames(
                        'rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition',
                        selectedMonth === m
                          ? 'bg-admin-secondary-container text-admin-on-secondary-container'
                          : 'text-admin-on-surface hover:bg-admin-surface-low',
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-admin-outline-variant text-admin-on-surface-variant">
                  <th className="pb-3 text-xs font-medium">Date</th>
                  <th className="pb-3 text-xs font-medium">Description</th>
                  <th className="pb-3 text-xs font-medium">Amount</th>
                  <th className="pb-3 text-xs font-medium">Status</th>
                  <th className="pb-3 text-right text-xs font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-outline-variant">
                {visibleTransactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center text-sm text-admin-on-surface-variant"
                    >
                      No transactions for {selectedMonth}.
                    </td>
                  </tr>
                ) : (
                  visibleTransactions.map((txn) => (
                    <tr
                      key={txn.id}
                      onClick={() => navigate('/customer/transactions')}
                      className="cursor-pointer transition hover:bg-admin-surface-low"
                    >
                      <td className="py-3.5 pr-3 text-xs whitespace-nowrap tabular-nums text-admin-on-surface-variant">
                        {formatDateLabel(txn.date)}
                      </td>
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-admin-secondary-container text-xs font-bold text-admin-on-secondary-container">
                            {(txn.description ?? txn.type).slice(0, 1)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs text-admin-on-surface-variant">{txn.type}</p>
                            <p className="truncate text-sm font-semibold text-admin-on-surface">
                              {txn.description ?? txn.type}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td
                        className={classNames(
                          'py-3.5 pr-3 text-sm font-semibold whitespace-nowrap tabular-nums',
                          txn.amount < 0 ? 'text-admin-error' : 'text-admin-on-positive',
                        )}
                      >
                        {txn.amount < 0 ? '-' : '+'}
                        {formatCurrencyINR(Math.abs(txn.amount))}
                      </td>
                      <td className="py-3.5 pr-3">
                        <StatusBadge label={txn.status} tone="success" />
                      </td>
                      <td
                        className="relative py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label={`Actions for ${txn.id}`}
                          onClick={() =>
                            setOpenRowMenuId((prev) => (prev === txn.id ? null : txn.id))
                          }
                          className="rounded-md p-1 text-admin-on-surface-variant hover:text-admin-on-surface"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        {openRowMenuId === txn.id ? (
                          <div className="absolute top-10 right-0 z-20 flex w-44 flex-col rounded-xl border border-admin-outline-variant bg-admin-surface-lowest p-1 text-left shadow-lg">
                            <button
                              type="button"
                              onClick={() => {
                                navigate('/customer/transactions')
                                setOpenRowMenuId(null)
                              }}
                              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-admin-on-surface hover:bg-admin-surface-low"
                            >
                              View Transaction
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(txn.id).catch(() => {})
                                setOpenRowMenuId(null)
                              }}
                              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-admin-on-surface hover:bg-admin-surface-low"
                            >
                              Copy Transaction ID
                            </button>
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-admin-outline-variant pt-4">
            <Link
              to="/customer/transfers"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-admin-primary-container hover:underline"
            >
              <ArrowLeftRight className="h-4 w-4" />
              Make a Transfer
            </Link>
            <Link
              to="/customer/transactions"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-admin-on-surface hover:underline"
            >
              View Full History
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="flex min-h-[420px] flex-col gap-4 lg:col-span-4">
          <article className="flex flex-1 flex-col rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-admin-on-surface">Quick Actions</h2>
              <button
                type="button"
                aria-label="Search quick actions"
                onClick={() => {
                  setLinkSearchOpen((prev) => !prev)
                  setLinkQuery('')
                }}
                className="text-admin-on-surface-variant transition hover:text-admin-primary-container"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>

            {linkSearchOpen ? (
              <div className="mb-3 flex items-center gap-2 rounded-full border border-admin-outline-variant bg-admin-surface-low px-3 py-2">
                <Search className="h-3.5 w-3.5 text-admin-on-surface-variant" />
                <input
                  type="text"
                  value={linkQuery}
                  onChange={(e) => setLinkQuery(e.target.value)}
                  placeholder="Filter actions..."
                  autoFocus
                  className="w-full bg-transparent text-sm text-admin-on-surface outline-none"
                />
              </div>
            ) : null}

            <p className="mb-2 text-xs text-admin-on-surface-variant">Jump to module</p>
            <div className="grid grid-cols-4 gap-2 text-center">
              {moduleShortcuts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="group flex flex-col items-center gap-1.5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-admin-surface-low text-deep-teal transition group-hover:bg-admin-secondary-container">
                    <item.Icon className="h-5 w-5" />
                  </span>
                  <span className="text-[11px] font-medium text-admin-on-surface-variant">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs text-admin-on-surface-variant">Account snapshot</p>
                <span className="text-[11px] font-semibold text-admin-primary-container">Live</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {accountHighlights.map((item) => (
                  <div key={item.label} className="rounded-xl bg-admin-surface-low px-3 py-2.5">
                    <p className="text-[11px] text-admin-on-surface-variant">{item.label}</p>
                    <p className="mt-0.5 text-sm font-semibold tabular-nums text-admin-on-surface">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article className="rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-admin-on-surface">Spend Volume</h3>
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={yearMenuOpen}
                  onClick={() => setYearMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-full border border-admin-outline-variant px-2.5 py-1 text-xs font-medium text-admin-on-surface transition hover:bg-admin-surface-low"
                >
                  {selectedYear}
                  <ChevronDown className="h-3 w-3" />
                </button>
                {yearMenuOpen ? (
                  <div className="absolute top-8 right-0 z-20 flex w-20 flex-col rounded-xl border border-admin-outline-variant bg-admin-surface-lowest p-1 shadow-lg">
                    {YEARS.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => {
                          setSelectedYear(yr)
                          setYearMenuOpen(false)
                        }}
                        className={classNames(
                          'rounded-lg px-2 py-1 text-left text-xs tabular-nums transition',
                          selectedYear === yr
                            ? 'bg-admin-secondary-container text-admin-on-secondary-container'
                            : 'text-admin-on-surface hover:bg-admin-surface-low',
                        )}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="grid h-28 grid-cols-7 items-end gap-1.5 pt-4">
              {volumeBars.map((bar) => {
                const highlighted = activeBarMonth === bar.month
                return (
                  <button
                    key={bar.month}
                    type="button"
                    onClick={() => setActiveBarMonth(bar.month)}
                    aria-label={`${bar.month} ${selectedYear}: ₹${bar.amount}K`}
                    className="group relative flex h-full flex-col items-center justify-end gap-1 focus:outline-none"
                  >
                    {highlighted ? (
                      <span className="absolute -top-1 z-10 whitespace-nowrap rounded-md bg-admin-positive px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-admin-on-positive">
                        ₹{bar.amount}K
                      </span>
                    ) : null}
                    <div
                      className={classNames(
                        'w-full rounded-md transition',
                        bar.heightClass,
                        highlighted
                          ? 'bg-deep-teal'
                          : 'bg-chart-bar-muted group-hover:bg-deep-teal/70',
                      )}
                    />
                    <span
                      className={
                        highlighted
                          ? 'text-[10px] font-semibold text-admin-on-surface'
                          : 'text-[10px] text-admin-on-surface-variant'
                      }
                    >
                      {bar.month}
                    </span>
                  </button>
                )
              })}
            </div>
          </article>

          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { label: 'Pay Bills', path: '/customer/transfers', Icon: Receipt },
                { label: 'Loans', path: '/customer/loans', Icon: WalletCards },
                { label: 'Profile', path: '/customer/profile', Icon: UserRound },
                { label: 'Support', path: '/customer/support', Icon: CircleHelp },
              ] as const
            ).map((item) => (
              <Link
                key={item.path + item.label}
                to={item.path}
                className="flex items-center gap-2 rounded-xl bg-admin-surface-lowest px-3 py-2.5 text-xs font-semibold text-admin-on-surface shadow-[0_4px_14px_rgba(25,28,27,0.04)] transition hover:bg-admin-secondary-container"
              >
                <item.Icon className="h-4 w-4 text-deep-teal" />
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
