import { Link } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { branchZones } from '@/features/admin/data/dashboardData'

export function BranchStatistics() {
  return (
    <div className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)]">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-bold text-[#142544]">Branch Statistics</h2>
        <Link to="/admin/branches" className="text-sm font-semibold text-[#1677F2] hover:underline">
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
          <p className="text-2xl font-bold text-[#142544]">25</p>
          <p className="text-xs font-medium text-[#64748B]">Branches</p>
        </div>
      </div>

      <div className="mt-2 space-y-2.5">
        {branchZones.map((zone) => (
          <div key={zone.name} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: zone.color }}
              />
              <span className="font-medium text-[#475569]">{zone.name}</span>
            </div>
            <span className="font-semibold text-[#142544]">{zone.value}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
