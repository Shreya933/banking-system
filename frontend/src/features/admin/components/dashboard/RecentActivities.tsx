import { Link } from 'react-router-dom'
import { recentActivities } from '@/features/admin/data/dashboardData'

export function RecentActivities() {
  return (
    <article className="rounded-lg border border-transparent bg-admin-surface-lowest p-gutter-lg">
      <div className="mb-gutter-md flex items-center justify-between">
        <h2 className="text-headline-md text-admin-on-surface">Recent Activities</h2>
        <Link
          to="/admin/notifications"
          className="text-label-md font-semibold text-admin-primary-container hover:text-admin-primary"
        >
          View All
        </Link>
      </div>

      <div className="flex flex-col gap-gutter-md">
        {recentActivities.map((activity, index) => (
          <div key={activity.id} className="flex gap-gutter-md">
            <div className="flex flex-col items-center">
              <span
                className="mt-1.5 h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: activity.color }}
              />
              {index < recentActivities.length - 1 ? (
                <span className="mt-1 w-px flex-1 bg-admin-outline-variant" />
              ) : null}
            </div>
            <div className="pb-1">
              <p className="text-body-md font-medium text-admin-on-surface">{activity.title}</p>
              <p className="mt-0.5 text-body-sm text-admin-on-surface-variant">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </article>
  )
}
