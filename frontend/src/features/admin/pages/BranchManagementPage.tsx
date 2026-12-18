import { useMemo, useState } from 'react'
import { CheckCircle2, MapPin, PauseCircle, Pencil, Plus, UserCog } from 'lucide-react'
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
import { createBranch } from '@/services/platformApi'

const theme = MODULE_THEMES.branches

export function BranchManagementPage() {
  const { user } = useAuth()
  const { state } = usePlatform()
  const items = state.branches
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    code: '',
    city: '',
    bankName: 'Horizon Trust Bank',
    manager: '',
  })

  const rows = useMemo(
    () =>
      items.filter((branch) =>
        `${branch.name} ${branch.city} ${branch.bankName} ${branch.code}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [items, search],
  )

  const selected = items.find((b) => b.id === selectedId)
  const activeCount = items.filter((b) => b.status === 'Active').length
  const totalStaff = items.reduce((sum, b) => sum + b.employees, 0)
  const cities = new Set(items.map((b) => b.city)).size

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Branch Management"
        subtitle="Manage branches across all participating banks."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
        actions={
          <PrimaryActionButton toneClassName={`${theme.button}`} onClick={() => setShowAdd((v) => !v)}>
            <Plus className="h-4 w-4" />
            Add Branch
          </PrimaryActionButton>
        }
      />

      <ModuleStatCards
        stats={[
          { label: 'Total Branches', value: items.length, hint: `${cities} cities`, tone: 'teal', icon: <MapPin className="h-5 w-5" /> },
          { label: 'Active', value: activeCount, hint: 'Operational', tone: 'emerald', icon: <CheckCircle2 className="h-5 w-5" /> },
          { label: 'Not Active', value: items.length - activeCount, hint: 'Paused / closed', tone: 'amber', icon: <PauseCircle className="h-5 w-5" /> },
          { label: 'Staff', value: totalStaff, hint: 'Across all branches', tone: 'blue', icon: <UserCog className="h-5 w-5" /> },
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

      {showAdd ? (
        <ModuleCard className={`mb-0 border-2 ${theme.border} bg-gradient-to-br ${theme.soft}`}>
          <div className="grid gap-3 sm:grid-cols-2">
            {(['name', 'code', 'city', 'bankName', 'manager'] as const).map((key) => (
              <label key={key} className="text-sm">
                <span className="mb-1.5 block capitalize">{key}</span>
                <input
                  value={form[key]}
                  onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                  className="w-full h-[42px] rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-4 py-2.5"
                />
              </label>
            ))}
          </div>
          <PrimaryActionButton
            className="mt-4"
            toneClassName={`${theme.button}`}
            onClick={() => {
              if (!user || !form.name || !form.code) return
              const bank =
                state.banks.find((b) => b.name === form.bankName) ?? state.banks[0]
              if (!bank) return
              const result = createBranch(user, {
                bankId: bank.id,
                name: form.name,
                code: form.code,
                city: form.city || 'TBD',
                zone: 'West',
                address: form.city || 'TBD',
                manager: form.manager || 'Unassigned',
              })
              setNotice(result.message)
              if (result.success) setShowAdd(false)
            }}
          >
            Save Branch
          </PrimaryActionButton>
        </ModuleCard>
      ) : null}

      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
        <ModuleCard>
          <ModuleToolbar search={search} onSearchChange={setSearch} placeholder="Search branches" />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              { key: 'id', header: 'Branch ID', render: (row) => row.id },
              {
                key: 'name',
                header: 'Branch',
                render: (row) => (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-teal-600" />
                    <div>
                      <p className="font-medium">{row.name}</p>
                      <p className="text-xs text-[#94A3B8]">{row.code}</p>
                    </div>
                  </div>
                ),
              },
              { key: 'bank', header: 'Bank', render: (row) => row.bankName },
              { key: 'city', header: 'City', render: (row) => row.city },
              { key: 'manager', header: 'Manager', render: (row) => row.manager },
              { key: 'employees', header: 'Employees', render: (row) => row.employees },
              {
                key: 'status',
                header: 'Status',
                render: (row) => (
                  <StatusBadge label={row.status} tone={row.status === 'Active' ? 'success' : 'warning'} />
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (row) => (
                  <button
                    type="button"
                    aria-label="Edit branch"
                    className="rounded-lg p-1.5 text-teal-600 hover:bg-teal-50"
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedId(row.id)
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                ),
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="Branch Details"
          emptyText="Select a branch to view details."
          accentClassName={theme.bar}
          hasSelection={Boolean(selected)}
        >
          {selected ? (
            <>
              <DetailRow label="Branch ID" value={selected.id} />
              <DetailRow label="Name" value={selected.name} />
              <DetailRow label="Code" value={selected.code} />
              <DetailRow label="Bank" value={selected.bankName} />
              <DetailRow label="City" value={selected.city} />
              <DetailRow label="Zone" value={selected.zone} />
              <DetailRow label="Address" value={selected.address} />
              <DetailRow label="Manager" value={selected.manager} />
              <DetailRow label="Employees" value={selected.employees} />
              <DetailRow label="Hours" value={selected.hours} />
              <DetailRow
                label="Status"
                value={<StatusBadge label={selected.status} tone={selected.status === 'Active' ? 'success' : 'warning'} />}
              />
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
