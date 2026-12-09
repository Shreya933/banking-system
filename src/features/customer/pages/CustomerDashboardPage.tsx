import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import {
  Bell,
  CalendarDays,
  ChevronDown,
  CreditCard,
  HandCoins,
  ShieldCheck,
  TrendingUp,
  Wallet,
  ArrowLeftRight,
  Receipt,
  Landmark,
} from 'lucide-react'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Sparkline } from '@/features/admin/components/dashboard/Sparkline'
import { useAuth } from '@/features/auth/context/AuthContext'
import { transactions } from '@/services/mockDataService'
import { formatCurrencyINR } from '@/utils/format'

const kpis = [
  {
    label: 'Available Balance',
    value: '₹ 1,25,750',
    growth: '6%',
    icon: Wallet,
    iconBg: '#E8F1FF',
    iconColor: '#1677F2',
    spark: [20, 24, 22, 28, 30, 34, 32, 38],
    sparkColor: '#1677F2',
  },
  {
    label: 'Active Accounts',
    value: '2',
    growth: '0%',
    icon: Landmark,
    iconBg: '#E8F8EF',
    iconColor: '#16A36A',
    spark: [2, 2, 2, 2, 2, 2, 2, 2],
    sparkColor: '#16A36A',
  },
  {
    label: 'Loan Limit',
    value: '₹ 5,00,000',
    growth: '4%',
    icon: HandCoins,
    iconBg: '#F1E8FF',
    iconColor: '#7C3AED',
    spark: [10, 12, 11, 14, 13, 16, 15, 18],
    sparkColor: '#7C3AED',
  },
  {
    label: 'Reward Points',
    value: '12',
    growth: '8%',
    icon: CreditCard,
    iconBg: '#FFF0E6',
    iconColor: '#F97316',
    spark: [4, 5, 6, 7, 8, 9, 10, 12],
    sparkColor: '#F97316',
  },
]

const quickActions = [
  { label: 'Transfer Money', path: '/customer/transfers', icon: ArrowLeftRight },
  { label: 'Pay Bills', path: '/customer/transfers', icon: Receipt },
  { label: 'Check Balance', path: '/customer/accounts', icon: Wallet },
  { label: 'Apply for Loan', path: '/customer/loans', icon: HandCoins },
]

export function CustomerDashboardPage() {
  const { user } = useAuth()
  const today = format(new Date(2026, 11, 7), 'MMM d, yyyy')
  const recent = transactions
    .filter((txn) => txn.customerId === user?.customerId)
    .slice(0, 3)

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-[#142544]">
            Welcome Back, {user?.name ?? 'Customer'}!
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Manage your finances with ease and security
          </p>
        </div>
        <div className="flex items-center gap-3 self-start">
          <button
            type="button"
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8EEF7] bg-white shadow-sm"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[11px] font-bold text-white">
              2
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
                key={card.label}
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

        <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
          <div className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Recent Transactions</h2>
              <Link to="/customer/transactions" className="text-sm font-semibold text-[#1677F2]">
                View All
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-xs tracking-wide text-[#64748B] uppercase">
                  <tr>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Description</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {recent.map((txn) => (
                    <tr key={txn.id}>
                      <td className="py-3">{format(new Date(txn.date), 'MMM d, yyyy')}</td>
                      <td className="py-3">{txn.description ?? txn.type}</td>
                      <td className={`py-3 font-semibold ${txn.amount < 0 ? 'text-red-600' : 'text-[#16A36A]'}`}>
                        {txn.amount < 0 ? '-' : '+'}
                        {formatCurrencyINR(Math.abs(txn.amount))}
                      </td>
                      <td className="py-3">
                        <StatusBadge label={txn.status} tone="success" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl bg-[#142544] p-5 text-white shadow-[0_8px_24px_rgba(20,37,68,0.12)]">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                <ShieldCheck className="h-5 w-5 text-[#93C5FD]" />
              </div>
              <h2 className="text-lg font-bold">Your Financial Security, Our Priority</h2>
              <p className="mt-2 text-sm text-slate-300">
                Bank with confidence. Your money is always protected.
              </p>
              <Link
                to="/customer/profile"
                className="mt-4 inline-flex rounded-xl bg-[#1677F2] px-4 py-2 text-sm font-semibold"
              >
                Learn More →
              </Link>
            </div>

            <div className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)]">
              <h2 className="mb-4 text-lg font-bold">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action) => {
                  const Icon = action.icon
                  return (
                    <Link
                      key={action.label}
                      to={action.path}
                      className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl bg-[#EEF5FF] px-3 py-4 text-center hover:bg-[#E0EDFF]"
                    >
                      <Icon className="h-5 w-5 text-[#1677F2]" />
                      <span className="text-xs font-semibold">{action.label}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
