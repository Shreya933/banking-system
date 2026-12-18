import type { ReactNode } from 'react'
import { classNames } from '@/utils/format'

interface ModuleWorkspaceProps {
  main: ReactNode
  detail?: ReactNode
  className?: string
}

/** Equal-height main table + detail panel layout used across admin modules. */
export function ModuleWorkspace({ main, detail, className = '' }: ModuleWorkspaceProps) {
  if (!detail) {
    return <div className={classNames('w-full', className)}>{main}</div>
  }

  return (
    <div
      className={classNames(
        'grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]',
        className,
      )}
    >
      <div className="min-w-0">{main}</div>
      <div className="min-w-0 xl:h-full">{detail}</div>
    </div>
  )
}
