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
    <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={onSearchChange} placeholder={placeholder} />
        {filters}
      </div>
      {actions}
    </div>
  )
}
