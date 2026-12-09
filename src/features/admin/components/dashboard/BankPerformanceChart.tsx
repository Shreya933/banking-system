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
    <div className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)] lg:col-span-2">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#142544]">Bank Performance Overview</h2>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl border border-[#E8EEF7] bg-[#F8FAFC] px-3 py-2 text-sm font-medium text-[#475569]"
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
                <stop offset="0%" stopColor="#1677F2" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#1677F2" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="depFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#16A36A" stopOpacity={0.16} />
                <stop offset="100%" stopColor="#16A36A" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="wdFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.14} />
                <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#EEF2F7" vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#94A3B8', fontSize: 12 }}
            />
            <YAxis
              tickFormatter={formatYAxis}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#94A3B8', fontSize: 12 }}
              domain={[0, 100000]}
              ticks={[0, 25000, 50000, 75000, 100000]}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #E8EEF7',
                boxShadow: '0 8px 24px rgba(20,37,68,0.08)',
              }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ paddingBottom: 12, fontSize: 12 }}
            />
            <Area
              type="monotone"
              dataKey="transactions"
              stroke="transparent"
              fill="url(#txFill)"
              legendType="none"
            />
            <Area
              type="monotone"
              dataKey="deposits"
              stroke="transparent"
              fill="url(#depFill)"
              legendType="none"
            />
            <Area
              type="monotone"
              dataKey="withdrawals"
              stroke="transparent"
              fill="url(#wdFill)"
              legendType="none"
            />
            <Line
              type="monotone"
              dataKey="transactions"
              name="Transactions"
              stroke="#1677F2"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#1677F2', strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="deposits"
              name="Deposits"
              stroke="#16A36A"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#16A36A', strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="withdrawals"
              name="Withdrawals"
              stroke="#7C3AED"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#7C3AED', strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
