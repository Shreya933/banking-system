import { DashboardHeader } from '@/features/admin/components/dashboard/DashboardHeader'
import { KpiCards } from '@/features/admin/components/dashboard/KpiCards'
import { BankPerformanceChart } from '@/features/admin/components/dashboard/BankPerformanceChart'
import { BranchStatistics } from '@/features/admin/components/dashboard/BranchStatistics'
import { RecentActivities } from '@/features/admin/components/dashboard/RecentActivities'
import { QuickActions } from '@/features/admin/components/dashboard/QuickActions'
import { SystemHealth } from '@/features/admin/components/dashboard/SystemHealth'

export function DashboardPage() {
  return (
    <div>
      <DashboardHeader />
      <div className="space-y-5">
        <KpiCards />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <BankPerformanceChart />
          <BranchStatistics />
        </div>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <RecentActivities />
          <QuickActions />
          <SystemHealth />
        </div>
      </div>
    </div>
  )
}
