import { Link } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { branchZones } from '@/features/admin/data/dashboardData'

export function BranchStatistics() {
  return (
    <article className="rounded-lg border border-transparent bg-admin-surface-lowest p-gutter-lg">
      <div className="mb-gutter-sm flex items-center justify-between">
        <h2 className="text-headline-md text-admin-on-surface">Branch Statistics</h2>
        <Link
          to="/admin/branches"
          className="text-label-md font-semibold text-admin-primary-container hover:text-admin-primary"
        >
          View All
        </Link>
      </div>

      <div className="relative mx-auto h-[220px] w-full max-w-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={branchZones}
              dataKey="value"
              nameKey="name"
              innerRadius={68}
              outerRadius={92}
              paddingAngle={3}
              stroke="none"
            >
              {branchZones.map((zone) => (
                <Cell key={zone.name} fill={zone.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-headline-lg text-admin-on-surface">25</p>
          <p className="text-body-sm text-admin-on-surface-variant">Branches</p>
        </div>
      </div>

      <div className="mt-gutter-sm flex flex-col gap-gutter-sm">
        {branchZones.map((zone) => (
          <div key={zone.name} className="flex items-center justify-between text-body-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: zone.color }} />
              <span className="text-admin-on-surface-variant">{zone.name}</span>
            </div>
            <span className="font-semibold text-admin-on-surface tabular-nums">{zone.value}%</span>
          </div>
        ))}
      </div>
    </article>
  )
}
