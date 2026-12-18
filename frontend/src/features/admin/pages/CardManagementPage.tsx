import { useMemo, useState } from 'react'
import { Ban, CheckCircle2, CreditCard, Unlock } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { setCardStatus } from '@/services/platformApi'
import { formatCurrencyINR } from '@/utils/format'

const theme = MODULE_THEMES.cards

function tone(status: string) {
  if (status === 'Active') return 'success' as const
  if (status === 'Blocked') return 'danger' as const
  return 'neutral' as const
}

export function CardManagementPage() {
  const { user } = useAuth()
  const { state } = usePlatform()
  const items = state.cards
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const rows = useMemo(
    () =>
      items.filter((card) =>
        `${card.id} ${card.holder} ${card.bankName} ${card.last4}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [items, search],
  )

  const selected = items.find((c) => c.id === selectedId)
  const active = items.filter((c) => c.status === 'Active').length
  const blocked = items.filter((c) => c.status === 'Blocked').length
  const credit = items.filter((c) => c.type.toLowerCase().includes('credit')).length

  const toggle = (id: string) => {
    if (!user) return
    const card = items.find((c) => c.id === id)
    if (!card) return
    setCardStatus(user, id, card.status === 'Blocked' ? 'Active' : 'Blocked')
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Card Management"
        subtitle="Debit and credit cards across participating banks. Full PAN/CVV never displayed."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          { label: 'Total Cards', value: items.length, hint: 'Issued', tone: 'violet', icon: <CreditCard className="h-5 w-5" /> },
          { label: 'Active', value: active, hint: 'In use', tone: 'emerald', icon: <CheckCircle2 className="h-5 w-5" /> },
          { label: 'Blocked', value: blocked, hint: 'Temporarily disabled', tone: 'rose', icon: <Ban className="h-5 w-5" /> },
          { label: 'Credit Cards', value: credit, hint: `${items.length - credit} debit`, tone: 'blue', icon: <CreditCard className="h-5 w-5" /> },
        ]}
      />

      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
        <ModuleCard>
          <ModuleToolbar search={search} onSearchChange={setSearch} placeholder="Search cards" />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              { key: 'id', header: 'Card ID', render: (row) => row.id },
              { key: 'bank', header: 'Bank', render: (row) => row.bankName },
              { key: 'holder', header: 'Customer', render: (row) => row.holder },
              { key: 'type', header: 'Type', render: (row) => row.type },
              { key: 'network', header: 'Network', render: (row) => row.network },
              { key: 'last4', header: 'Number', render: (row) => `•••• ${row.last4}` },
              {
                key: 'status',
                header: 'Status',
                render: (row) => <StatusBadge label={row.status} tone={tone(row.status)} />,
              },
              {
                key: 'actions',
                header: 'Controls',
                render: (row) => (
                  <button
                    type="button"
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      row.status === 'Blocked'
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggle(row.id)
                    }}
                  >
                    {row.status === 'Blocked' ? (
                      <>
                        <Unlock className="h-3.5 w-3.5" /> Unblock
                      </>
                    ) : (
                      <>
                        <Ban className="h-3.5 w-3.5" /> Block
                      </>
                    )}
                  </button>
                ),
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="Card Details"
          emptyText="Select a card to view details."
          accentClassName={theme.bar}
          hasSelection={Boolean(selected)}
          footer={
            selected ? (
              <PrimaryActionButton
                className="w-full justify-center"
                toneClassName={
                  selected.status === 'Blocked'
                    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25'
                    : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/25'
                }
                onClick={() => toggle(selected.id)}
              >
                {selected.status === 'Blocked' ? <Unlock className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                {selected.status === 'Blocked' ? 'Unblock Card' : 'Block Card'}
              </PrimaryActionButton>
            ) : null
          }
        >
          {selected ? (
            <>
              <DetailRow label="Card ID" value={selected.id} />
              <DetailRow label="Holder" value={selected.holder} />
              <DetailRow label="Bank" value={selected.bankName} />
              <DetailRow label="Type" value={selected.type} />
              <DetailRow label="Network" value={selected.network} />
              <DetailRow label="Number" value={`•••• ${selected.last4}`} />
              <DetailRow label="Expiry" value={selected.expiry} />
              {selected.limit ? <DetailRow label="Limit" value={formatCurrencyINR(selected.limit)} /> : null}
              <DetailRow label="Status" value={<StatusBadge label={selected.status} tone={tone(selected.status)} />} />
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
