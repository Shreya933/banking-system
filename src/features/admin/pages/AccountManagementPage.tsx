import { useMemo, useState } from 'react'
import { Landmark, Snowflake, Wallet, Banknote } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { accounts } from '@/features/admin/data/moduleData'
import { formatCurrencyINR } from '@/utils/format'

const theme = MODULE_THEMES.accounts

function statusTone(status: string) {
  if (status === 'Active') return 'success' as const
  if (status === 'Frozen') return 'danger' as const
  return 'info' as const
}

function typeTone(type: string) {
  if (type === 'Savings') return 'success' as const
  if (type === 'Current') return 'info' as const
  return 'warning' as const
}

export function AccountManagementPage() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const rows = useMemo(
    () =>
      accounts.filter((account) => {
        const matchesSearch = `${account.id} ${account.customer} ${account.bankName} ${account.maskedNumber}`
          .toLowerCase()
          .includes(search.toLowerCase())
        const matchesType = type === 'All' || account.type === type
        return matchesSearch && matchesType
      }),
    [search, type],
  )

  const selected = accounts.find((a) => a.id === selectedId)
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0)
  const frozen = accounts.filter((a) => a.status === 'Frozen').length
  const active = accounts.filter((a) => a.status === 'Active').length

  return (
    <div>
      <PageHeader
        title="Account Management"
        subtitle="Accounts across all participating banks."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          { label: 'Total Accounts', value: accounts.length, hint: 'All banks', tone: 'emerald', icon: <Wallet className="h-5 w-5" /> },
          { label: 'Total Balance', value: formatCurrencyINR(totalBalance), hint: 'Combined holdings', tone: 'blue', icon: <Banknote className="h-5 w-5" /> },
          { label: 'Active', value: active, hint: 'Transacting normally', tone: 'teal', icon: <Landmark className="h-5 w-5" /> },
          { label: 'Frozen', value: frozen, hint: 'Restricted', tone: 'rose', icon: <Snowflake className="h-5 w-5" /> },
        ]}
      />

      <div className="grid gap-5 xl:grid-cols-[1.6fr_0.7fr]">
        <ModuleCard>
          <ModuleToolbar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search accounts"
            filters={
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="rounded-xl border border-[#E8EEF7] bg-white px-3 py-2.5 text-sm"
              >
                <option>All</option>
                <option>Savings</option>
                <option>Current</option>
                <option>Fixed Deposit</option>
              </select>
            }
          />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              { key: 'id', header: 'Account ID', render: (row) => row.id },
              { key: 'masked', header: 'Number', render: (row) => row.maskedNumber },
              { key: 'customer', header: 'Customer', render: (row) => row.customer },
              { key: 'bank', header: 'Bank', render: (row) => row.bankName },
              { key: 'branch', header: 'Branch', render: (row) => row.branch },
              { key: 'type', header: 'Type', render: (row) => <StatusBadge label={row.type} tone={typeTone(row.type)} /> },
              {
                key: 'balance',
                header: 'Balance',
                render: (row) => <span className="font-semibold">{formatCurrencyINR(row.balance)}</span>,
              },
              {
                key: 'status',
                header: 'Status',
                render: (row) => <StatusBadge label={row.status} tone={statusTone(row.status)} />,
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="Account Details"
          emptyText="Select an account to view details."
          accentClassName={theme.bar}
          hasSelection={Boolean(selected)}
        >
          {selected ? (
            <>
              <DetailRow label="Account ID" value={selected.id} />
              <DetailRow label="Number" value={selected.maskedNumber} />
              <DetailRow label="Customer" value={selected.customer} />
              <DetailRow label="Bank" value={selected.bankName} />
              <DetailRow label="Branch" value={selected.branch} />
              <DetailRow label="Type" value={<StatusBadge label={selected.type} tone={typeTone(selected.type)} />} />
              <DetailRow label="Balance" value={<span className="font-bold text-emerald-700">{formatCurrencyINR(selected.balance)}</span>} />
              <DetailRow label="Opened On" value={selected.openedOn} />
              <DetailRow label="Status" value={<StatusBadge label={selected.status} tone={statusTone(selected.status)} />} />
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
