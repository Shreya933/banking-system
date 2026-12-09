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
import { branches as seed } from '@/features/admin/data/moduleData'

const theme = MODULE_THEMES.branches

export function BranchManagementPage() {
  const [search, setSearch] = useState('')
  const [items, setItems] = useState(seed)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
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
    <div>
      <PageHeader
        title="Branch Management"
        subtitle="Manage branches across all participating banks."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
        actions={
          <PrimaryActionButton toneClassName={`${theme.button} shadow-lg`} onClick={() => setShowAdd((v) => !v)}>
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

      {showAdd ? (
        <ModuleCard className={`mb-5 border-2 ${theme.border} bg-gradient-to-br ${theme.soft}`}>
          <div className="grid gap-3 sm:grid-cols-2">
            {(['name', 'code', 'city', 'bankName', 'manager'] as const).map((key) => (
              <label key={key} className="text-sm">
                <span className="mb-1.5 block capitalize">{key}</span>
                <input
                  value={form[key]}
                  onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                  className="w-full rounded-xl border border-[#E8EEF7] bg-white px-3 py-2.5"
                />
              </label>
            ))}
          </div>
          <PrimaryActionButton
            className="mt-4"
            toneClassName={`${theme.button} shadow-lg`}
            onClick={() => {
              if (!form.name || !form.code) return
              setItems((prev) => [
                {
                  id: `BR-NEW-${prev.length + 1}`,
                  bankId: 'BNK001',
                  bankName: form.bankName,
                  name: form.name,
                  code: form.code,
                  city: form.city || 'TBD',
                  zone: 'West',
                  address: form.city || 'TBD',
                  manager: form.manager || 'Unassigned',
                  employees: 0,
                  status: 'Active',
                  hours: 'Mon–Sat 9:30 AM – 4:30 PM',
                },
                ...prev,
              ])
              setShowAdd(false)
            }}
          >
            Save Branch
          </PrimaryActionButton>
        </ModuleCard>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.5fr_0.7fr]">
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
