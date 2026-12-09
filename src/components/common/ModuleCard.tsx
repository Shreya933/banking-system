import type { ReactNode } from 'react'
import { classNames } from '@/utils/format'

interface ModuleCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
}

export function ModuleCard({ children, className = '', hover = false }: ModuleCardProps) {
  return (
    <div
      className={classNames(
        'rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_8px_24px_rgba(20,37,68,0.04)]',
        hover ? 'transition hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(20,37,68,0.08)]' : '',
        className,
      )}
    >
      {children}
    </div>
  )
}
