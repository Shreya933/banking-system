interface StatusBadgeProps {
  label: string
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral'
}

const tones: Record<NonNullable<StatusBadgeProps['tone']>, string> = {
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  warning: 'bg-amber-50 text-amber-700 ring-amber-100',
  danger: 'bg-red-50 text-red-700 ring-red-100',
  info: 'bg-blue-50 text-blue-700 ring-blue-100',
  neutral: 'bg-slate-50 text-slate-600 ring-slate-100',
}

export function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}
    >
      {label}
    </span>
  )
}
