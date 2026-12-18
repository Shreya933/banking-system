interface StatusBadgeProps {
  label: string
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral'
}

const tones: Record<NonNullable<StatusBadgeProps['tone']>, string> = {
  success: 'bg-admin-positive text-admin-on-positive',
  warning: 'bg-amber-100 text-amber-900',
  danger: 'bg-red-100 text-admin-error',
  info: 'bg-deep-teal/10 text-deep-teal',
  neutral: 'bg-admin-surface-highest text-admin-on-surface-variant',
}

export function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-sm px-gutter-sm py-0.5 text-label-sm font-semibold ${tones[tone]}`}
    >
      {label}
    </span>
  )
}
