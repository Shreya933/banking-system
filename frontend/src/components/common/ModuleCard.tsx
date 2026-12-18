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
        'h-full rounded-2xl bg-admin-surface-lowest p-5 shadow-[0_8px_24px_rgba(15,104,102,0.05)]',
        hover ? 'transition-colors duration-150 hover:bg-admin-surface-bright' : '',
        className,
      )}
    >
      {children}
    </div>
  )
}
