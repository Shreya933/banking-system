import { ChevronDown } from 'lucide-react'
import {
  Area,
  CartesianGrid,
  Legend,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { performanceData } from '@/features/admin/data/dashboardData'

function formatYAxis(value: number) {
  if (value === 0) return '0'
  return `${value / 1000}K`
}

export function BankPerformanceChart() {
  return (
    <article className="rounded-lg border border-transparent bg-admin-surface-lowest p-gutter-lg lg:col-span-2">
      <div className="mb-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <h2 className="text-headline-md text-admin-on-surface">Bank Performance Overview</h2>
        <button
          type="button"
          className="inline-flex items-center gap-gutter-sm rounded-md border border-admin-outline-variant bg-admin-surface-low px-gutter-md py-gutter-sm text-label-md text-admin-on-surface-variant"
        >
          Last 6 Months
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={performanceData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="txFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0D4A42" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#0D4A42" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#E1E3E1" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#5C5F5E', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={formatYAxis} tick={{ fill: '#5C5F5E', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: '1px solid #E1E3E1',
                background: '#FFFFFF',
              }}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="transactions"
              name="Transactions"
              stroke="#0D4A42"
              fill="url(#txFill)"
              strokeWidth={2}
            />
            <Line type="monotone" dataKey="deposits" name="Deposits" stroke="#9FBDB9" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="withdrawals" name="Withdrawals" stroke="#4E625E" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </article>
  )
}
