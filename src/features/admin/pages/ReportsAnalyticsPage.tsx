import { useState } from 'react'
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
import { Banknote, HandCoins, TrendingDown, Wallet } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'

const theme = MODULE_THEMES.reports

const branchPerformance = [
  { branch: 'Mumbai', deposits: 82, loans: 54 },
  { branch: 'Pune', deposits: 64, loans: 41 },
  { branch: 'Delhi', deposits: 71, loans: 48 },
  { branch: 'Chennai', deposits: 58, loans: 36 },
  { branch: 'Bengaluru', deposits: 76, loans: 52 },
]

const monthlySummary = [
  { month: 'Jul', revenue: 42 },
  { month: 'Aug', revenue: 48 },
  { month: 'Sep', revenue: 51 },
  { month: 'Oct', revenue: 57 },
  { month: 'Nov', revenue: 63 },
  { month: 'Dec', revenue: 70 },
]

const ranges = ['3M', '6M'] as const

export function ReportsAnalyticsPage() {
  const [range, setRange] = useState<(typeof ranges)[number]>('6M')
  const trend = range === '3M' ? monthlySummary.slice(-3) : monthlySummary
  const first = trend[0].revenue
  const last = trend[trend.length - 1].revenue
  const growth = Math.round(((last - first) / first) * 100)
  const topBranch = [...branchPerformance].sort((a, b) => b.deposits - a.deposits)[0]

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Banking reports, branch performance and financial summaries."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
        actions={
          <div className="inline-flex rounded-xl bg-indigo-50 p-1">
            {ranges.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                  range === r ? 'bg-indigo-600 text-white shadow' : 'text-indigo-700 hover:bg-indigo-100'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        }
      />

      <ModuleStatCards
        stats={[
          { label: 'Monthly Revenue', value: `₹ ${last} Cr`, hint: `${growth >= 0 ? '+' : ''}${growth}% over ${range}`, tone: 'blue', icon: <Banknote className="h-5 w-5" /> },
          { label: 'Active Accounts', value: '41,280', hint: `Top branch: ${topBranch.branch}`, tone: 'emerald', icon: <Wallet className="h-5 w-5" /> },
          { label: 'Loan Disbursed', value: '₹ 18.4 Cr', hint: 'This quarter', tone: 'violet', icon: <HandCoins className="h-5 w-5" /> },
          { label: 'NPA Ratio', value: '1.8%', hint: 'Within target', tone: 'amber', icon: <TrendingDown className="h-5 w-5" /> },
        ]}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ModuleCard className="border-t-4 border-t-indigo-500">
          <h2 className="mb-4 text-lg font-bold text-[#142544]">Branch Performance</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchPerformance}>
                <CartesianGrid stroke="#EEF2F7" vertical={false} />
                <XAxis dataKey="branch" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="deposits" fill="#6366F1" radius={[8, 8, 0, 0]} />
                <Bar dataKey="loans" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ModuleCard>
        <ModuleCard className="border-t-4 border-t-violet-500">
          <h2 className="mb-4 text-lg font-bold text-[#142544]">Financial Summary Trend</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid stroke="#EEF2F7" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#7C3AED" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ModuleCard>
      </div>
    </div>
  )
}
