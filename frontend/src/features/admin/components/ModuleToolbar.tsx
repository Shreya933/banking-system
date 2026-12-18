import type { ReactNode } from 'react'
import { SearchInput } from '@/components/common/SearchInput'

interface ModuleToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  placeholder?: string
  filters?: ReactNode
  actions?: ReactNode
}

export function ModuleToolbar({
  search,
  onSearchChange,
  placeholder,
  filters,
  actions,
}: ModuleToolbarProps) {
  return (
    <div className="mb-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="min-w-[200px] flex-1 basis-[220px]">
          <SearchInput value={search} onChange={onSearchChange} placeholder={placeholder} />
        </div>
        {filters ? (
          <div className="flex flex-wrap items-center gap-2.5">{filters}</div>
        ) : null}
        {actions ? <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  )
}
