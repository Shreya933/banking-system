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
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { setAccountStatus } from '@/services/platformApi'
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
  const { user } = useAuth()
  const { state } = usePlatform()
  const accounts = state.accounts
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const rows = useMemo(
    () =>
      accounts.filter((account) => {
        const matchesSearch = `${account.id} ${account.customer} ${account.bankName} ${account.maskedNumber}`
          .toLowerCase()
          .includes(search.toLowerCase())
        const matchesType = type === 'All' || account.type === type
        return matchesSearch && matchesType
      }),
    [accounts, search, type],
  )

  const selected = accounts.find((a) => a.id === selectedId)
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0)
  const frozen = accounts.filter((a) => a.status === 'Frozen').length
  const active = accounts.filter((a) => a.status === 'Active').length

  const toggleFreeze = () => {
    if (!user || !selected) return
    const next = selected.status === 'Frozen' ? 'Active' : 'Frozen'
    const result = setAccountStatus(user, selected.id, next)
    setNotice(result.message)
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Account Management"
        subtitle="Customer accounts opened after KYC approval across participating banks."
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

      {notice ? (
        <div className="rounded-xl border border-admin-outline-variant bg-admin-surface-low px-4 py-2.5 text-sm">
          {notice}
          <button type="button" className="ml-3 text-xs underline" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
        <ModuleCard>
          <ModuleToolbar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search accounts"
            filters={
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="h-[42px] rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-4 py-2.5 text-sm"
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
          footer={
            selected ? (
              <PrimaryActionButton
                className="w-full justify-center"
                toneClassName={
                  selected.status === 'Frozen'
                    ? theme.button
                    : 'bg-admin-error hover:bg-red-700 text-white'
                }
                onClick={toggleFreeze}
              >
                <Snowflake className="h-4 w-4" />
                {selected.status === 'Frozen' ? 'Unfreeze Account' : 'Freeze Account'}
              </PrimaryActionButton>
            ) : null
          }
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
