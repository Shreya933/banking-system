import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { classNames } from '@/utils/format'

interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: ReactNode
  icon?: LucideIcon
  accentClassName?: string
  chipClassName?: string
}

export function PageHeader({
  title,
  subtitle,
  actions,
  icon: Icon,
  accentClassName = 'from-blue-500 to-sky-400',
  chipClassName = 'bg-blue-100 text-blue-700',
}: PageHeaderProps) {
  return (
    <div className="mb-6 overflow-hidden rounded-2xl border border-[#E8EEF7] bg-white shadow-[0_10px_28px_rgba(20,37,68,0.05)]">
      <div className={classNames('h-1.5 w-full bg-gradient-to-r', accentClassName)} />
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          {Icon ? (
            <div
              className={classNames(
                'mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                chipClassName,
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
          ) : null}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#142544]">{title}</h1>
            {subtitle ? <p className="mt-1 max-w-2xl text-sm text-[#64748B]">{subtitle}</p> : null}
          </div>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  )
}
