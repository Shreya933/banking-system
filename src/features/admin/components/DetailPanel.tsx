import type { ReactNode } from 'react'
import { ModuleCard } from '@/components/common/ModuleCard'
import { classNames } from '@/utils/format'

interface DetailPanelProps {
  title: string
  emptyText?: string
  accentClassName?: string
  children?: ReactNode
  footer?: ReactNode
  hasSelection?: boolean
}

export function DetailPanel({
  title,
  emptyText = 'Select a record to view details.',
  accentClassName = 'from-blue-500 to-sky-400',
  children,
  footer,
  hasSelection = false,
}: DetailPanelProps) {
  return (
    <ModuleCard className="overflow-hidden p-0">
      <div className={classNames('h-1.5 w-full bg-gradient-to-r', accentClassName)} />
      <div className="p-5">
        <h2 className="mb-4 text-lg font-bold text-[#142544]">{title}</h2>
        {hasSelection ? (
          <div className="space-y-3">{children}</div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#Dbe4f3] bg-[#F8FBFF] px-4 py-10 text-center text-sm text-[#94A3B8]">
            {emptyText}
          </div>
        )}
        {hasSelection && footer ? <div className="mt-5 border-t border-[#E8EEF7] pt-4">{footer}</div> : null}
      </div>
    </ModuleCard>
  )
}

export function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl bg-[#F8FAFC] px-3 py-2.5 text-sm">
      <span className="text-[#64748B]">{label}</span>
      <span className="text-right font-medium text-[#142544]">{value}</span>
    </div>
  )
}
