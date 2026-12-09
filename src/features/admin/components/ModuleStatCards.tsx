import type { ReactNode } from 'react'
import { classNames } from '@/utils/format'

export interface ModuleStat {
  label: string
  value: string | number
  hint?: string
  tone?: 'blue' | 'teal' | 'amber' | 'rose' | 'emerald' | 'violet' | 'slate' | 'orange' | 'cyan'
  icon?: ReactNode
}

const tones: Record<NonNullable<ModuleStat['tone']>, string> = {
  blue: 'from-blue-500/15 via-white to-white border-blue-100 text-blue-700',
  teal: 'from-teal-500/15 via-white to-white border-teal-100 text-teal-700',
  amber: 'from-amber-500/15 via-white to-white border-amber-100 text-amber-800',
  rose: 'from-rose-500/15 via-white to-white border-rose-100 text-rose-700',
  emerald: 'from-emerald-500/15 via-white to-white border-emerald-100 text-emerald-700',
  violet: 'from-violet-500/15 via-white to-white border-violet-100 text-violet-700',
  slate: 'from-slate-500/15 via-white to-white border-slate-200 text-slate-700',
  orange: 'from-orange-500/15 via-white to-white border-orange-100 text-orange-700',
  cyan: 'from-cyan-500/15 via-white to-white border-cyan-100 text-cyan-700',
}

interface ModuleStatCardsProps {
  stats: ModuleStat[]
  className?: string
}

export function ModuleStatCards({ stats, className = '' }: ModuleStatCardsProps) {
  return (
    <div
      className={classNames(
        'mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4',
        className,
      )}
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={classNames(
            'rounded-2xl border bg-gradient-to-br p-4 shadow-[0_10px_24px_rgba(20,37,68,0.04)] transition hover:-translate-y-0.5',
            tones[stat.tone ?? 'blue'],
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-wide uppercase opacity-80">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-[#142544]">{stat.value}</p>
              {stat.hint ? <p className="mt-1 text-xs text-[#64748B]">{stat.hint}</p> : null}
            </div>
            {stat.icon ? (
              <div className="rounded-xl bg-white/80 p-2 shadow-sm">{stat.icon}</div>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  )
}
