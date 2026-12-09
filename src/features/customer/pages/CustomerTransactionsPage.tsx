import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { useAuth } from '@/features/auth/context/AuthContext'
import { transactions } from '@/services/mockDataService'
import { formatCurrencyINR } from '@/utils/format'

export function CustomerTransactionsPage() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All')
  const [fromDate, setFromDate] = useState('')

  const rows = useMemo(
    () =>
      transactions.filter((txn) => {
        if (txn.customerId !== user?.customerId) return false
        const matchesSearch = `${txn.id} ${txn.description} ${txn.type}`
          .toLowerCase()
          .includes(search.toLowerCase())
        const matchesType = type === 'All' || txn.type === type
        const matchesDate = !fromDate || txn.date >= fromDate
        return matchesSearch && matchesType && matchesDate
      }),
    [fromDate, search, type, user?.customerId],
  )

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle="Your personal transaction history only."
        actions={
          <button
            type="button"
            className="rounded-xl bg-[#1677F2] px-4 py-2.5 text-sm font-semibold text-white"
            onClick={() => window.alert('Statement download prepared (demo only).')}
          >
            Download Statement
          </button>
        }
      />
      <ModuleCard>
        <ModuleToolbar
          search={search}
          onSearchChange={setSearch}
          placeholder="Search transactions"
          filters={<>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded-xl border border-[#E8EEF7] bg-white px-3 py-2.5 text-sm"
            >
              <option>All</option>
              <option>UPI Payment</option>
              <option>Salary Credit</option>
              <option>Online Purchase</option>
              <option>Deposit</option>
            </select>
            <input aria-label="Transactions from date" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="rounded-xl border border-[#E8EEF7] bg-white px-3 py-2.5 text-sm" />
          </>}
        />
        <DataTable
          rows={rows}
          rowKey={(row) => row.id}
          columns={[
            { key: 'id', header: 'Txn ID', render: (row) => row.id },
            { key: 'date', header: 'Date', render: (row) => row.date },
            { key: 'desc', header: 'Description', render: (row) => row.description ?? row.type },
            {
              key: 'amount',
              header: 'Amount',
              render: (row) => (
                <span className={row.amount < 0 ? 'text-red-600' : 'text-[#16A36A]'}>
                  {row.amount < 0 ? 'Debit ' : 'Credit '}
                  {formatCurrencyINR(Math.abs(row.amount))}
                </span>
              ),
            },
            {
              key: 'status',
              header: 'Status',
              render: (row) => <StatusBadge label={row.status} tone="success" />,
            },
          ]}
        />
      </ModuleCard>
    </div>
  )
}
