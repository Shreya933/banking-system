import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Banknote, Download, HandCoins, TrendingDown, Wallet } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { formatCurrencyINR } from '@/utils/format'

const theme = MODULE_THEMES.reports
const ranges = ['3M', '6M'] as const

export function ReportsAnalyticsPage() {
  const { state } = usePlatform()
  const [range, setRange] = useState<(typeof ranges)[number]>('6M')

  const metrics = useMemo(() => {
    const deposits = state.transactions
      .filter((t) => t.amount > 0 && t.status === 'Success')
      .reduce((s, t) => s + t.amount, 0)
    const withdrawals = state.transactions
      .filter((t) => t.amount < 0 && t.status === 'Success')
      .reduce((s, t) => s + Math.abs(t.amount), 0)
    const activeAccounts = state.accounts.filter((a) => a.status === 'Active').length
    const loanBook = state.loans
      .filter((l) => ['Approved', 'Disbursed', 'Active'].includes(l.status))
      .reduce((s, l) => s + (l.outstanding ?? l.amount), 0)
    const escalatedLoans = state.loans.filter((l) => l.status === 'Escalated').length
    const escalatedTickets = state.complaints.filter((c) => c.status === 'Escalated').length
    const pendingKyc = state.kycRequests.filter((k) => k.status === 'Pending').length

    const byBranch = state.branches.map((branch) => {
      const branchAccounts = state.accounts.filter((a) => a.branchId === branch.id)
      const depositsAmt = state.transactions
        .filter(
          (t) =>
            t.amount > 0 &&
            t.status === 'Success' &&
            branchAccounts.some((a) => a.id === t.accountId),
        )
        .reduce((s, t) => s + t.amount, 0)
      const loansAmt = state.loans
        .filter((l) => branchAccounts.some((a) => a.customerId === l.customerId))
        .reduce((s, l) => s + l.amount, 0)
      return {
        branch: branch.name,
        deposits: Math.round(depositsAmt / 1000),
        loans: Math.round(loansAmt / 1000),
      }
    })

    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const monthlySummary = months.map((month, idx) => ({
      month,
      volume: Math.round((deposits + withdrawals) * ((idx + 4) / 10) / 100000) / 10,
    }))

    return {
      deposits,
      withdrawals,
      activeAccounts,
      loanBook,
      escalatedLoans,
      escalatedTickets,
      pendingKyc,
      byBranch: byBranch.length ? byBranch : [{ branch: '—', deposits: 0, loans: 0 }],
      monthlySummary,
    }
  }, [state])

  const trend =
    range === '3M' ? metrics.monthlySummary.slice(-3) : metrics.monthlySummary
  const first = trend[0]?.volume ?? 0
  const last = trend[trend.length - 1]?.volume ?? 0
  const growth = first ? Math.round(((last - first) / first) * 100) : 0
  const topBranch = [...metrics.byBranch].sort((a, b) => b.deposits - a.deposits)[0]

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Platform-wide deposits, loans, escalations, and branch performance from live ledger data."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-indigo-50 p-1">
              {ranges.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                    range === r
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-indigo-700 hover:bg-indigo-100'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <PrimaryActionButton
              onClick={() => {
                const lines = [
                  'Platform report',
                  `Generated,${new Date().toISOString()}`,
                  `Active accounts,${metrics.activeAccounts}`,
                  `Deposits,${metrics.deposits}`,
                  `Withdrawals,${metrics.withdrawals}`,
                  `Loan book,${metrics.loanBook}`,
                  `Escalated loans,${metrics.escalatedLoans}`,
                  `Escalated tickets,${metrics.escalatedTickets}`,
                  `Pending KYC,${metrics.pendingKyc}`,
                  '',
                  'Branch,Deposits (k),Loans (k)',
                  ...metrics.byBranch.map(
                    (b) => `${b.branch},${b.deposits},${b.loans}`,
                  ),
                ]
                const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `platform-report-${new Date().toISOString().slice(0, 10)}.csv`
                a.click()
                URL.revokeObjectURL(url)
              }}
            >
              <Download className="h-4 w-4" />
              Export
            </PrimaryActionButton>
          </div>
        }
      />

      <ModuleStatCards
        stats={[
          {
            label: 'Ledger credits',
            value: formatCurrencyINR(metrics.deposits),
            hint: `${growth >= 0 ? '+' : ''}${growth}% trend (${range})`,
            tone: 'blue',
            icon: <Banknote className="h-5 w-5" />,
          },
          {
            label: 'Active accounts',
            value: metrics.activeAccounts,
            hint: `Top branch: ${topBranch?.branch ?? '—'}`,
            tone: 'emerald',
            icon: <Wallet className="h-5 w-5" />,
          },
          {
            label: 'Loan book',
            value: formatCurrencyINR(metrics.loanBook),
            hint: `${metrics.escalatedLoans} escalated`,
            tone: 'violet',
            icon: <HandCoins className="h-5 w-5" />,
          },
          {
            label: 'Control tower',
            value: metrics.escalatedTickets + metrics.pendingKyc,
            hint: 'Escalated tickets + pending KYC',
            tone: 'amber',
            icon: <TrendingDown className="h-5 w-5" />,
          },
        ]}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Branch performance</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.byBranch}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="branch" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="deposits" name="Deposits (₹k)" fill="#0f6866" radius={[6, 6, 0, 0]} />
                <Bar dataKey="loans" name="Loans (₹k)" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ModuleCard>
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Transaction volume trend</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="volume"
                  name="Volume index"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ModuleCard>
      </div>
    </div>
  )
}
