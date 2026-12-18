import { useCallback, useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Download } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import { fetchDashboard, type ApiManagerDashboard } from '@/services/bankingApi'
import { formatCurrencyINR } from '@/utils/format'

export function ManagerReportsPage() {
  const { user } = useAuth()
  const [dash, setDash] = useState<ApiManagerDashboard | null>(null)

  const reload = useCallback(async () => {
    const data = await fetchDashboard()
    if (data.role === 'manager') setDash(data)
  }, [])

  useEffect(() => {
    if (!user) return
    void reload().catch(() => setDash(null))
  }, [user?.id, reload])

  const m = dash?.metrics
  const bars = [
    { label: 'Customers', value: m?.activeCustomers ?? 0 },
    { label: 'Accounts', value: m?.activeAccounts ?? 0 },
    { label: 'MTD txns', value: m?.transactionCount ?? 0 },
    { label: 'Active loans', value: m?.activeLoans ?? 0 },
    { label: 'Pending', value: m?.pendingApprovals ?? 0 },
  ]

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Reports"
        subtitle="Live branch metrics from MongoDB — updates when approvals and ledger posts change."
        actions={
          <PrimaryActionButton
            onClick={() => {
              const lines = [
                `Branch,${dash?.branchName ?? ''}`,
                `Bank,${dash?.bankName ?? ''}`,
                `Customers,${m?.activeCustomers ?? 0}`,
                `Deposits,${m?.totalBalance ?? 0}`,
                `MTD transactions,${m?.transactionCount ?? 0}`,
                `Active loans,${m?.activeLoans ?? 0}`,
                `Pending approvals,${m?.pendingApprovals ?? 0}`,
              ]
              const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = 'branch-report.csv'
              a.click()
              URL.revokeObjectURL(url)
            }}
          >
            <Download className="h-4 w-4" />
            Export Report
          </PrimaryActionButton>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ModuleCard>
          <p className="text-xs text-admin-on-surface-variant">Book deposits</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {formatCurrencyINR(m?.totalBalance ?? 0)}
          </p>
        </ModuleCard>
        <ModuleCard>
          <p className="text-xs text-admin-on-surface-variant">Deposits today</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {formatCurrencyINR(m?.depositsToday ?? 0)}
          </p>
        </ModuleCard>
        <ModuleCard>
          <p className="text-xs text-admin-on-surface-variant">Withdrawals today</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {formatCurrencyINR(m?.withdrawalsToday ?? 0)}
          </p>
        </ModuleCard>
        <ModuleCard>
          <p className="text-xs text-admin-on-surface-variant">Pending decisions</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">{m?.pendingApprovals ?? 0}</p>
        </ModuleCard>
      </div>

      <ModuleCard>
        <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Live branch snapshot</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bars}>
              <CartesianGrid stroke="#E2E8E6" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#0F6866" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ModuleCard>
    </div>
  )
}
