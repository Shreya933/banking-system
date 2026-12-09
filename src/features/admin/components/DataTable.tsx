import type { ReactNode } from 'react'
import { classNames } from '@/utils/format'

export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  className?: string
}

interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  emptyMessage?: string
  selectedKey?: string | null
  onRowClick?: (row: T) => void
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyMessage = 'No records found.',
  selectedKey,
  onRowClick,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#E8EEF7]">
      <table className="min-w-full divide-y divide-[#E8EEF7] text-left text-sm">
        <thead className="bg-gradient-to-r from-[#F8FAFC] to-[#F1F6FF]">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-4 py-3 text-xs font-semibold tracking-wide text-[#64748B] uppercase"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F1F5F9] bg-white">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-[#94A3B8]">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const key = rowKey(row)
              const selected = selectedKey === key
              return (
                <tr
                  key={key}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={classNames(
                    'transition',
                    onRowClick ? 'cursor-pointer' : '',
                    selected ? 'bg-blue-50/80' : 'hover:bg-[#F8FBFF]',
                  )}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={classNames('px-4 py-3 text-[#142544]', column.className)}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
