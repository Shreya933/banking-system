import type { ReactNode } from 'react'
import { classNames } from '@/utils/format'

export interface ModuleStat {
  label: string
  value: string | number
  hint?: string
  tone?: 'blue' | 'teal' | 'amber' | 'rose' | 'emerald' | 'violet' | 'slate' | 'orange' | 'cyan'
  icon?: ReactNode
}

interface ModuleStatCardsProps {
  stats: ModuleStat[]
  className?: string
}

export function ModuleStatCards({ stats, className = '' }: ModuleStatCardsProps) {
  return (
    <div
      className={classNames(
        'mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4',
        className,
      )}
    >
      {stats.map((stat) => (
        <article
          key={stat.label}
          className="flex min-h-[124px] flex-col justify-between rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(15,104,102,0.05)]"
        >
          <header className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wide text-admin-on-surface-variant uppercase">
                {stat.label}
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-admin-on-surface">
                {stat.value}
              </p>
            </div>
            {stat.icon ? (
              <div className="rounded-xl bg-admin-secondary-container p-2.5 text-deep-teal">
                {stat.icon}
              </div>
            ) : null}
          </header>
          {stat.hint ? (
            <span className="mt-3 w-fit rounded-md bg-admin-positive px-2 py-0.5 text-[11px] font-semibold tabular-nums text-admin-on-positive">
              {stat.hint}
            </span>
          ) : null}
        </article>
      ))}
    </div>
  )
}
