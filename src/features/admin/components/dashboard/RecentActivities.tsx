import { Link } from 'react-router-dom'
import { recentActivities } from '@/features/admin/data/dashboardData'

export function RecentActivities() {
  return (
    <div className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-[#142544]">Recent Activities</h2>
        <Link
          to="/admin/notifications"
          className="text-sm font-semibold text-[#1677F2] hover:underline"
        >
          View All
        </Link>
      </div>

      <div className="space-y-4">
        {recentActivities.map((activity, index) => (
          <div key={activity.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className="mt-1.5 h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: activity.color }}
              />
              {index < recentActivities.length - 1 ? (
                <span className="mt-1 w-px flex-1 bg-[#E8EEF7]" />
              ) : null}
            </div>
            <div className="pb-1">
              <p className="text-sm font-medium text-[#142544]">{activity.title}</p>
              <p className="mt-0.5 text-xs text-[#94A3B8]">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
