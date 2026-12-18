import { Search } from 'lucide-react'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
}: SearchInputProps) {
  return (
    <div className="relative min-w-[220px] flex-1">
      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-admin-on-surface-variant" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-full border border-admin-outline-variant bg-admin-surface-lowest py-2 pr-3 pl-10 text-sm text-admin-on-surface outline-none placeholder:text-admin-on-surface-variant focus:border-deep-teal focus:ring-2 focus:ring-deep-teal/20"
      />
    </div>
  )
}
