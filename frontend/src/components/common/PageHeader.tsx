import { useContext, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  ModuleChromeContext,
  useModuleActions,
} from '@/features/admin/context/ModuleChromeContext'
import { classNames } from '@/utils/format'

interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: ReactNode
  icon?: LucideIcon
  accentClassName?: string
  chipClassName?: string
  /** Kept for compatibility; admin title lives in AdminTopBar. */
  actionsOnly?: boolean
}

/**
 * Admin: lifts actions into AdminTopBar and renders nothing (avoids duplicate titles).
 * Other roles: classic header card with title + actions.
 */
export function PageHeader({
  title,
  subtitle,
  actions,
  icon: Icon,
  accentClassName = 'bg-deep-teal',
  chipClassName = 'bg-admin-secondary-container text-admin-on-secondary-container',
}: PageHeaderProps) {
  const isAdminChrome = useContext(ModuleChromeContext) === true
  useModuleActions(actions ?? null)

  if (isAdminChrome) return null

  return (
    <div className="mb-5 overflow-hidden rounded-2xl bg-admin-surface-lowest shadow-[0_8px_24px_rgba(15,104,102,0.05)]">
      <div className={classNames('h-1 w-full', accentClassName)} />
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          {Icon ? (
            <div
              className={classNames(
                'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                chipClassName,
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
          ) : null}
          <div>
            <h1 className="text-xl font-bold tracking-tight text-admin-on-surface">{title}</h1>
            {subtitle ? <p className="mt-1 max-w-2xl text-sm text-admin-on-surface-variant">{subtitle}</p> : null}
          </div>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  )
}
