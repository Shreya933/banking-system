import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import {
  Bell,
  CalendarDays,
  ChevronDown,
  FileBarChart2,
  HandCoins,
  Headphones,
  IndianRupee,
  Landmark,
  TrendingUp,
  Users,
  Building2,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Sparkline } from '@/features/admin/components/dashboard/Sparkline'

const kpis = [
  {
    id: 'customers',
    label: 'Branch Customers',
    value: '3,250',
    growth: '8%',
    icon: Users,
    iconBg: '#E8F1FF',
    iconColor: '#1677F2',
    spark: [14, 18, 16, 22, 20, 26, 24, 30],
    sparkColor: '#1677F2',
  },
  {
    id: 'deposits',
    label: 'Branch Deposits',
    value: '₹ 24.8 Cr',
    growth: '12%',
    icon: Landmark,
    iconBg: '#E8F8EF',
    iconColor: '#16A36A',
    spark: [12, 15, 14, 18, 17, 21, 20, 25],
    sparkColor: '#16A36A',
  },
  {
    id: 'transactions',
    label: 'Transactions',
    value: '₹ 32.5 Cr',
    growth: '15%',
    icon: IndianRupee,
    iconBg: '#F1E8FF',
    iconColor: '#7C3AED',
    spark: [16, 20, 18, 24, 22, 28, 27, 34],
    sparkColor: '#7C3AED',
  },
  {
    id: 'loans',
    label: 'Active Loans',
    value: '824',
    growth: '10%',
    icon: HandCoins,
    iconBg: '#FFF0E6',
    iconColor: '#F97316',
    spark: [10, 12, 11, 15, 14, 18, 17, 21],
    sparkColor: '#F97316',
  },
]

const performance = [
  { month: 'Jul', deposits: 18, withdrawals: 12 },
  { month: 'Aug', deposits: 21, withdrawals: 14 },
  { month: 'Sep', deposits: 19, withdrawals: 15 },
  { month: 'Oct', deposits: 24, withdrawals: 16 },
  { month: 'Nov', deposits: 27, withdrawals: 18 },
  { month: 'Dec', deposits: 31, withdrawals: 20 },
]

const segments = [
  { name: 'Individual', value: 52, color: '#1677F2' },
  { name: 'Business', value: 32, color: '#16A36A' },
  { name: 'Corporate', value: 16, color: '#7C3AED' },
]

const quickActions = [
  { label: 'View Branch Details', path: '/manager/operations', icon: Building2 },
  { label: 'Generate Report', path: '/manager/reports', icon: FileBarChart2 },
  { label: 'Manage Staff', path: '/manager/operations', icon: Users },
  { label: 'Customer Support', path: '/manager/customers', icon: Headphones },
]

export function ManagerDashboardPage() {
  const today = format(new Date(2026, 11, 7), 'MMM d, yyyy')

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-[#142544]">
            Welcome Back, Branch Manager!
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Here&apos;s an overview of your branch performance
          </p>
        </div>
        <div className="flex items-center gap-3 self-start">
          <button
            type="button"
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8EEF7] bg-white shadow-sm"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[11px] font-bold text-white">
              3
            </span>
          </button>
          <button
            type="button"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E8EEF7] bg-white px-3.5 text-sm font-medium shadow-sm"
          >
            <CalendarDays className="h-4 w-4 text-[#64748B]" />
            {today}
            <ChevronDown className="h-4 w-4 text-[#94A3B8]" />
          </button>
        </div>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.id}
                className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)]"
              >
                <div className="flex items-start justify-between">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full"
                    style={{ backgroundColor: card.iconBg, color: card.iconColor }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <Sparkline data={card.spark} color={card.sparkColor} />
                </div>
                <p className="mt-4 text-[28px] leading-none font-bold text-[#142544]">{card.value}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-[#64748B]">{card.label}</p>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#16A36A]">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {card.growth}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)] xl:col-span-2">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#142544]">Branch Performance</h2>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E8EEF7] bg-[#F8FAFC] px-3 py-2 text-sm font-medium text-[#475569]"
              >
                Last 6 Months
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performance}>
                  <CartesianGrid stroke="#EEF2F7" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="deposits" name="Deposits" fill="#1677F2" radius={[8, 8, 0, 0]} />
                  <Bar
                    dataKey="withdrawals"
                    name="Withdrawals"
                    fill="#7C3AED"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)]">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#142544]">Customer Segments</h2>
              <Link to="/manager/customers" className="text-sm font-semibold text-[#1677F2]">
                View All
              </Link>
            </div>
            <div className="relative mx-auto h-[200px] w-full max-w-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segments}
                    dataKey="value"
                    innerRadius={60}
                    outerRadius={82}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {segments.map((segment) => (
                      <Cell key={segment.name} fill={segment.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-2xl font-bold text-[#142544]">3,250</p>
                <p className="text-xs text-[#64748B]">Customers</p>
              </div>
            </div>
            <div className="mt-2 space-y-2">
              {segments.map((segment) => (
                <div key={segment.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: segment.color }} />
                    <span className="text-[#475569]">{segment.name}</span>
                  </div>
                  <span className="font-semibold">{segment.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)]">
          <h2 className="mb-4 text-lg font-bold text-[#142544]">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <Link
                  key={action.label}
                  to={action.path}
                  className="flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl bg-[#EEF5FF] px-3 py-4 text-center transition hover:bg-[#E0EDFF]"
                >
                  <Icon className="h-5 w-5 text-[#1677F2]" />
                  <span className="text-xs font-semibold text-[#142544]">{action.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
