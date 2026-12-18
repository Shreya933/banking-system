import type { ReactNode } from 'react'
import { classNames } from '@/utils/format'

interface DetailPanelProps {
  title: string
  emptyText?: string
  accentClassName?: string
  children?: ReactNode
  headerActions?: ReactNode
  footer?: ReactNode
  hasSelection?: boolean
  className?: string
}

export function DetailPanel({
  title,
  emptyText = 'Select a record to view details.',
  accentClassName = 'bg-deep-teal',
  children,
  headerActions,
  footer,
  hasSelection = false,
  className,
}: DetailPanelProps) {
  return (
    <div
      className={classNames(
        'flex w-full min-w-0 flex-col overflow-hidden rounded-2xl bg-admin-surface-lowest shadow-[0_8px_24px_rgba(15,104,102,0.05)]',
        'xl:sticky xl:top-24 xl:max-h-[calc(100dvh-7.5rem)]',
        className,
      )}
    >
      <div className={classNames('h-1 w-full shrink-0', accentClassName)} />
      <div className="flex min-h-0 flex-1 flex-col p-4 sm:p-5">
        <div className="mb-3 flex shrink-0 items-start justify-between gap-3">
          <h2 className="text-base font-bold text-admin-on-surface">{title}</h2>
          {headerActions ? <div className="shrink-0">{headerActions}</div> : null}
        </div>
        {hasSelection ? (
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain pr-0.5">
            {children}
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-admin-outline-variant bg-admin-surface-low px-4 py-10 text-center text-sm text-admin-on-surface-variant">
            {emptyText}
          </div>
        )}
        {hasSelection && footer ? (
          <div className="mt-3 shrink-0 space-y-2 border-t border-admin-outline-variant pt-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-lg bg-admin-surface-low px-3 py-2 text-sm">
      <p className="text-[10px] font-semibold tracking-wide text-admin-on-surface-variant uppercase">
        {label}
      </p>
      <div className="mt-0.5 break-words font-medium text-admin-on-surface">{value}</div>
    </div>
  )
}
