import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'

const daily = [
  { day: 'Mon', txns: 120 },
  { day: 'Tue', txns: 148 },
  { day: 'Wed', txns: 132 },
  { day: 'Thu', txns: 165 },
  { day: 'Fri', txns: 190 },
  { day: 'Sat', txns: 110 },
]

const growth = [
  { month: 'Jul', customers: 2860 },
  { month: 'Aug', customers: 2940 },
  { month: 'Sep', customers: 3010 },
  { month: 'Oct', customers: 3105 },
  { month: 'Nov', customers: 3180 },
  { month: 'Dec', customers: 3250 },
]

export function ManagerReportsPage() {
  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Branch-scoped performance, transaction and growth reports."
        actions={
          <button
            type="button"
            onClick={() => window.alert('Branch report export prepared (demo only).')}
            className="rounded-xl bg-[#1677F2] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Export Report
          </button>
        }
      />
      <div className="mb-5 flex flex-wrap gap-3">
        <select className="rounded-xl border border-[#E8EEF7] bg-white px-3 py-2.5 text-sm">
          <option>Last 7 Days</option>
          <option>Last 30 Days</option>
          <option>Last 6 Months</option>
        </select>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold">Daily Transactions</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily}>
                <CartesianGrid stroke="#EEF2F7" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="txns" fill="#1677F2" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ModuleCard>
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold">Customer Growth</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growth}>
                <CartesianGrid stroke="#EEF2F7" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="customers" stroke="#16A36A" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ModuleCard>
      </div>
    </div>
  )
}
