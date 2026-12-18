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
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-admin-outline-variant">
            {columns.map((column) => (
              <th
                key={column.key}
                className={classNames(
                  'pb-3 text-[11px] font-semibold tracking-wide whitespace-nowrap text-admin-on-surface-variant uppercase',
                  column.className,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-admin-outline-variant">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="py-12 text-center text-sm text-admin-on-surface-variant"
              >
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
                    'transition-colors duration-150',
                    onRowClick ? 'cursor-pointer' : '',
                    selected ? 'bg-admin-secondary-container/70' : 'hover:bg-admin-surface-low',
                  )}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={classNames(
                        'py-3.5 pr-3 align-middle text-sm text-admin-on-surface',
                        column.className,
                      )}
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
