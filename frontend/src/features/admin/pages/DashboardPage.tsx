import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  ChevronDown,
  CreditCard,
  HandCoins,
  Landmark,
  MoreHorizontal,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react'
import { monthlyVolumeByYear } from '@/features/admin/data/dashboardData'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { getDashboardMetrics } from '@/services/platformApi'
import { classNames, formatCurrencyINR } from '@/utils/format'

const ZONE_COLORS = ['#0F6866', '#75D013', '#9FBDB9', '#004F0D', '#1B4F8A']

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

export function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { state, revisedAt } = usePlatform()
  const metrics = useMemo(() => getDashboardMetrics(user), [user, revisedAt])
  const transactions = state.transactions
  const activeBanks = useMemo(
    () => state.banks.filter((bank) => bank.status === 'Active'),
    [state.banks],
  )
  const partnerBanks = useMemo(
    () =>
      activeBanks.map((bank, index) => ({
        code: bank.code,
        name: bank.name,
        customers: String(
          state.users.filter(
            (u) => u.bankId === bank.id && u.role.toLowerCase().includes('customer'),
          ).length,
        ),
        colorClass:
          index % 4 === 0
            ? 'bg-deep-teal'
            : index % 4 === 1
              ? 'bg-forest-green'
              : index % 4 === 2
                ? 'bg-[#1A857F]'
                : 'bg-[#5C8A84]',
      })),
    [activeBanks, state.users],
  )
  const bankCodesLabel = activeBanks.map((bank) => bank.code).join(' · ') || 'No active banks'
  const branchZones = useMemo(() => {
    const counts = new Map<string, number>()
    state.branches.forEach((branch) => {
      const zone = branch.zone || 'Other'
      counts.set(zone, (counts.get(zone) ?? 0) + 1)
    })
    const total = state.branches.length || 1
    return Array.from(counts.entries()).map(([name, count], index) => ({
      name: `${name} Zone`,
      value: Math.round((count / total) * 100),
      color: ZONE_COLORS[index % ZONE_COLORS.length]!,
    }))
  }, [state.branches])
  const [selectedMonth, setSelectedMonth] = useState<(typeof MONTH_FILTERS)[number]>('All Months')
  const [monthMenuOpen, setMonthMenuOpen] = useState(false)
  const [selectedYear, setSelectedYear] = useState<(typeof YEARS)[number]>('2026')
  const [yearMenuOpen, setYearMenuOpen] = useState(false)
  const [activeBarMonth, setActiveBarMonth] = useState('Dec')
  const [activeZone, setActiveZone] = useState<string | null>(null)
  const [linkSearchOpen, setLinkSearchOpen] = useState(false)
  const [linkQuery, setLinkQuery] = useState('')
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null)

  const volumeBars = monthlyVolumeByYear[selectedYear] ?? monthlyVolumeByYear['2026']

  const visibleTransactions = useMemo(() => {
    return transactions
      .filter((tx) =>
        selectedMonth === 'All Months' ? true : monthLabel(tx.date) === selectedMonth,
      )
      .slice(0, 5)
  }, [selectedMonth, transactions])

  const moduleShortcuts = (
    [
      { id: 'users', label: 'Users', path: '/admin/users', Icon: Users },
      { id: 'branches', label: 'Branches', path: '/admin/branches', Icon: Landmark },
      { id: 'kyc', label: 'KYC', path: '/admin/kyc', Icon: ShieldCheck },
      { id: 'loans', label: 'Loans', path: '/admin/loans', Icon: HandCoins },
    ] as const
  ).filter((item) =>
    linkQuery.trim() ? item.label.toLowerCase().includes(linkQuery.toLowerCase()) : true,
  )

  return (
    <div className="flex flex-col gap-5">
      {/* Row 1 — four equal KPI cards */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <article className="flex min-h-[148px] flex-col justify-between rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)]">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-admin-on-surface">Total Bank Balance</h3>
              <p className="mt-0.5 text-xs text-admin-on-surface-variant">
                Across {activeBanks.length} active banks
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-admin-secondary-container text-admin-primary-container">
              <Wallet className="h-5 w-5" />
            </span>
          </header>
          <p className="mt-4 text-[28px] leading-none font-bold tracking-tight tabular-nums text-admin-on-surface">
            {formatCurrencyINR(metrics.totalBalance)}
          </p>
          <footer className="mt-3 flex items-center gap-2">
            <span className="rounded-md bg-admin-positive px-2 py-0.5 text-xs font-semibold tabular-nums text-admin-on-positive">
              +10%
            </span>
            <span className="text-xs text-admin-on-surface-variant">from last month</span>
          </footer>
        </article>

        <article className="flex min-h-[148px] flex-col justify-between rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)]">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-admin-on-surface">Active Customers</h3>
              <p className="mt-0.5 text-xs text-admin-on-surface-variant">Across all banks</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-admin-positive text-admin-on-positive">
              <Users className="h-5 w-5" />
            </span>
          </header>
          <p className="mt-4 text-[28px] leading-none font-bold tracking-tight tabular-nums text-admin-on-surface">
            {metrics.activeCustomers.toLocaleString('en-IN')}
          </p>
          <footer className="mt-3 flex items-center gap-2">
            <span className="rounded-md bg-admin-positive px-2 py-0.5 text-xs font-semibold tabular-nums text-admin-on-positive">
              +12%
            </span>
            <span className="text-xs text-admin-on-surface-variant">growth</span>
          </footer>
        </article>

        <article className="flex min-h-[148px] flex-col justify-between rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)]">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-admin-on-surface">Total Deposits</h3>
              <p className="mt-0.5 text-xs text-admin-on-surface-variant">Last month</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-admin-secondary-container text-admin-primary-container">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </header>
          <p className="mt-4 text-[28px] leading-none font-bold tracking-tight tabular-nums text-admin-on-surface">
            {formatCurrencyINR(metrics.deposits)}
          </p>
          <footer className="mt-3 flex items-center gap-2">
            <span className="rounded-md bg-admin-positive px-2 py-0.5 text-xs font-semibold tabular-nums text-admin-on-positive">
              +6.5%
            </span>
            <span className="text-xs text-admin-on-surface-variant">vs prior month</span>
          </footer>
        </article>

        <article className="flex min-h-[148px] flex-col justify-between rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)]">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-admin-on-surface">Total Withdrawals</h3>
              <p className="mt-0.5 text-xs text-admin-on-surface-variant">Last month</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-admin-error">
              <ArrowDownRight className="h-5 w-5" />
            </span>
          </header>
          <p className="mt-4 text-[28px] leading-none font-bold tracking-tight tabular-nums text-admin-on-surface">
            {formatCurrencyINR(metrics.withdrawals)}
          </p>
          <footer className="mt-3 flex items-center gap-2">
            <span className="rounded-md bg-red-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-admin-error">
              -4.2%
            </span>
            <span className="text-xs text-admin-on-surface-variant">vs prior month</span>
          </footer>
        </article>
      </section>

      {/* Row 2 — Network + Branch Distribution (equal height) */}
      <section
        aria-label="Network overview"
        className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12"
      >
        <div className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl bg-deep-teal p-6 text-white shadow-[0_8px_24px_rgba(15,104,102,0.22)] lg:col-span-7">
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
                <h2 className="text-lg font-bold">CBMS Network</h2>
                <span className="rounded-md bg-electric-lime px-2 py-0.5 text-[11px] font-semibold text-admin-on-accent">
                  Live
                </span>
              </div>
              <p className="mt-1 text-sm text-white/80">
                Track consolidated balances and network health across partner banks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/banks')}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-admin-on-surface shadow-sm transition hover:scale-105"
              aria-label="Refresh banks"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

          <div className="relative z-10 mt-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-[family-name:var(--font-admin-mono)] text-base tracking-wide tabular-nums">
                {bankCodesLabel}
              </p>
              <p className="mt-1 text-sm text-white/75">
                {activeBanks.length} participating institution
                {activeBanks.length === 1 ? '' : 's'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/banks')}
              className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/25"
            >
              Manage
            </button>
          </div>
        </div>

        <article className="flex min-h-[220px] flex-col justify-between rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)] lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-admin-on-surface">Branch Distribution</h2>
              <p className="mt-0.5 text-xs text-admin-on-surface-variant">
                {state.branches.length} branches nationwide
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/branches')}
              className="text-admin-on-surface-variant transition hover:text-admin-primary-container"
              aria-label="Open branches"
            >
              <Landmark className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 flex flex-1 items-center gap-5">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              {branchZones.map((zone) => {
                const highlighted = activeZone === zone.name
                return (
                  <button
                    key={zone.name}
                    type="button"
                    onMouseEnter={() => setActiveZone(zone.name)}
                    onMouseLeave={() => setActiveZone(null)}
                    onClick={() => navigate('/admin/branches')}
                    className={classNames(
                      'flex items-center justify-between rounded-lg px-2 py-1.5 text-left transition',
                      highlighted ? 'bg-admin-surface-low' : 'hover:bg-admin-surface-low',
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm text-admin-on-surface-variant">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: zone.color }}
                      />
                      {zone.name}
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-admin-on-surface">
                      {zone.value}%
                    </span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => navigate('/admin/branches')}
              aria-label="Branch growth +8.4%"
              className="relative flex h-[108px] w-[108px] shrink-0 items-center justify-center rounded-full transition hover:scale-105"
            >
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden>
                <circle cx="50" cy="50" r="42" className="stroke-chart-bar-track" strokeWidth="5" fill="none" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="#0F6866"
                  strokeWidth="5"
                  fill="none"
                  strokeDasharray="264"
                  strokeDashoffset="45"
                  strokeLinecap="round"
                />
                <circle cx="50" cy="50" r="32" className="stroke-chart-bar-track" strokeWidth="4" fill="none" />
                <circle
                  cx="50"
                  cy="50"
                  r="32"
                  stroke="#9FBDB9"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray="201"
                  strokeDashoffset="80"
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-sm font-bold tabular-nums text-admin-on-surface">+8.4%</span>
            </button>
          </div>
        </article>
      </section>

      {/* Row 3 — Activity table + Quick Actions / Volume (aligned) */}
      <section
        aria-label="Activity and actions"
        className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12"
      >
        <div className="flex min-h-[420px] flex-col rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)] lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-admin-on-surface">Recent Platform Activity</h2>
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
                  <th className="pb-3 text-xs font-medium">Bank / Account</th>
                  <th className="pb-3 text-xs font-medium">Amount</th>
                  <th className="pb-3 text-right text-xs font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-outline-variant">
                {visibleTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-admin-on-surface-variant">
                      No activity recorded for {selectedMonth}.
                    </td>
                  </tr>
                ) : (
                  visibleTransactions.map((tx) => (
                    <tr
                      key={tx.id}
                      onClick={() => navigate('/admin/transactions')}
                      className="cursor-pointer transition hover:bg-admin-surface-low"
                    >
                      <td className="py-3.5 pr-3 text-xs whitespace-nowrap tabular-nums text-admin-on-surface-variant">
                        {formatDateLabel(tx.date)}
                      </td>
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-admin-secondary-container text-xs font-bold text-admin-on-secondary-container">
                            {tx.type.slice(0, 1)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs text-admin-on-surface-variant">{tx.type}</p>
                            <p className="truncate text-sm font-semibold text-admin-on-surface">
                              {tx.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-3 text-xs whitespace-nowrap text-admin-on-surface-variant">
                        {tx.bankName} · {tx.accountId}
                      </td>
                      <td className="py-3.5 pr-3 text-sm font-semibold whitespace-nowrap tabular-nums text-admin-on-surface">
                        {tx.amount > 0 ? '+' : ''}
                        {formatCurrencyINR(Math.abs(tx.amount))}
                      </td>
                      <td className="relative py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          aria-label={`Actions for ${tx.id}`}
                          onClick={() => setOpenRowMenuId((prev) => (prev === tx.id ? null : tx.id))}
                          className="rounded-md p-1 text-admin-on-surface-variant hover:text-admin-on-surface"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        {openRowMenuId === tx.id ? (
                          <div className="absolute top-10 right-0 z-20 flex w-44 flex-col rounded-xl border border-admin-outline-variant bg-admin-surface-lowest p-1 text-left shadow-lg">
                            <button
                              type="button"
                              onClick={() => {
                                navigate('/admin/transactions')
                                setOpenRowMenuId(null)
                              }}
                              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-admin-on-surface hover:bg-admin-surface-low"
                            >
                              View Transaction
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(tx.id).catch(() => {})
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
              to="/admin/fund-transfers"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-admin-primary-container hover:underline"
            >
              <RefreshCw className="h-4 w-4" />
              Review Fund Transfers
            </Link>
            <Link
              to="/admin/transactions"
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
                  <span className="text-[11px] font-medium text-admin-on-surface-variant">{item.label}</span>
                </button>
              ))}
            </div>

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs text-admin-on-surface-variant">Partner banks</p>
                <span className="text-[11px] font-semibold text-admin-primary-container">
                  {activeBanks.length} active
                </span>
              </div>
              <div className="flex gap-2">
                {partnerBanks.map((bank) => (
                  <button
                    key={bank.code}
                    type="button"
                    aria-label={`Open ${bank.name}`}
                    onClick={() => navigate('/admin/banks')}
                    className={classNames(
                      'flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-transparent transition hover:ring-admin-primary-container/50',
                      bank.colorClass,
                    )}
                    title={`${bank.name} · ${bank.customers} customers`}
                  >
                    {bank.code.slice(0, 1)}
                  </button>
                ))}
              </div>
            </div>

          </article>

          <article className="rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(25,28,27,0.04)]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-admin-on-surface">Transaction Volume</h3>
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
                    aria-label={`${bar.month} ${selectedYear}: ₹${bar.amount}L`}
                    className="group relative flex h-full flex-col items-center justify-end gap-1 focus:outline-none"
                  >
                    {highlighted ? (
                      <span className="absolute -top-1 z-10 whitespace-nowrap rounded-md bg-admin-positive px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-admin-on-positive">
                        ₹{bar.amount}L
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
                { label: 'Cards', path: '/admin/cards', Icon: CreditCard },
                { label: 'Banks', path: '/admin/banks', Icon: Building2 },
                { label: 'Accounts', path: '/admin/accounts', Icon: Wallet },
                { label: 'Settings', path: '/admin/settings', Icon: Settings },
              ] as const
            ).map((item) => (
              <Link
                key={item.path}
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
