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
      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#E8EEF7] bg-white py-2.5 pr-3 pl-10 text-sm text-[#142544] outline-none placeholder:text-[#94A3B8] focus:border-[#1677F2] focus:ring-2 focus:ring-[#1677F2]/20"
      />
    </div>
  )
}
