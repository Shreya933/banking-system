import { useMemo, useState } from 'react'
import { Briefcase, CheckCircle2, Plus, UserCog, Users } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { employees as seed } from '@/features/admin/data/moduleData'

const theme = MODULE_THEMES.employees

export function EmployeeManagementPage() {
  const [search, setSearch] = useState('')
  const [items, setItems] = useState(seed)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({
    name: '',
    designation: '',
    email: '',
    bankName: 'Horizon Trust Bank',
    branch: 'Pune Camp',
  })

  const rows = useMemo(
    () =>
      items.filter((employee) =>
        `${employee.name} ${employee.designation} ${employee.bankName} ${employee.branch}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [items, search],
  )

  const selected = items.find((e) => e.id === selectedId)
  const activeCount = items.filter((e) => e.status === 'Active').length
  const roles = new Set(items.map((e) => e.designation)).size

  return (
    <div>
      <PageHeader
        title="Employee Management"
        subtitle="Staff records across participating banks and branches."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
        actions={
          <PrimaryActionButton toneClassName={`${theme.button} shadow-lg`} onClick={() => setShowAdd((v) => !v)}>
            <Plus className="h-4 w-4" />
            Add Employee
          </PrimaryActionButton>
        }
      />

      <ModuleStatCards
        stats={[
          { label: 'Total Staff', value: items.length, hint: 'All banks', tone: 'blue', icon: <Users className="h-5 w-5" /> },
          { label: 'Active', value: activeCount, hint: 'On duty', tone: 'emerald', icon: <CheckCircle2 className="h-5 w-5" /> },
          { label: 'Not Active', value: items.length - activeCount, hint: 'On leave / inactive', tone: 'amber', icon: <UserCog className="h-5 w-5" /> },
          { label: 'Designations', value: roles, hint: 'Distinct roles', tone: 'violet', icon: <Briefcase className="h-5 w-5" /> },
        ]}
      />

      {showAdd ? (
        <ModuleCard className={`mb-5 border-2 ${theme.border} bg-gradient-to-br ${theme.soft}`}>
          <div className="grid gap-3 sm:grid-cols-2">
            {(['name', 'designation', 'email', 'bankName', 'branch'] as const).map((key) => (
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
              if (!form.name.trim() || !form.email.trim()) return
              const next = {
                id: `EMP${String(items.length + 1).padStart(3, '0')}`,
                name: form.name.trim(),
                designation: form.designation.trim() || 'Staff',
                bankId: 'BNK001',
                bankName: form.bankName,
                branchId: 'BR-HT-001',
                branch: form.branch,
                email: form.email.trim(),
                status: 'Active',
              }
              setItems((prev) => [next, ...prev])
              setSelectedId(next.id)
              setForm({ name: '', designation: '', email: '', bankName: form.bankName, branch: form.branch })
              setShowAdd(false)
            }}
          >
            Save Employee
          </PrimaryActionButton>
        </ModuleCard>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.5fr_0.7fr]">
        <ModuleCard>
          <ModuleToolbar search={search} onSearchChange={setSearch} placeholder="Search employees" />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              { key: 'id', header: 'Employee ID', render: (row) => row.id },
              {
                key: 'name',
                header: 'Name',
                render: (row) => (
                  <div className="flex items-center gap-2">
                    <UserCog className="h-4 w-4 text-indigo-600" />
                    <span className="font-medium">{row.name}</span>
                  </div>
                ),
              },
              { key: 'designation', header: 'Designation', render: (row) => row.designation },
              { key: 'bank', header: 'Bank', render: (row) => row.bankName },
              { key: 'branch', header: 'Branch', render: (row) => row.branch },
              { key: 'email', header: 'Email', render: (row) => row.email },
              {
                key: 'status',
                header: 'Status',
                render: (row) => (
                  <StatusBadge label={row.status} tone={row.status === 'Active' ? 'success' : 'warning'} />
                ),
              },
            ]}
          />
        </ModuleCard>

        <DetailPanel
          title="Employee Details"
          emptyText="Select an employee to view details."
          accentClassName={theme.bar}
          hasSelection={Boolean(selected)}
        >
          {selected ? (
            <>
              <DetailRow label="Employee ID" value={selected.id} />
              <DetailRow label="Name" value={selected.name} />
              <DetailRow label="Designation" value={selected.designation} />
              <DetailRow label="Bank" value={selected.bankName} />
              <DetailRow label="Branch" value={selected.branch} />
              <DetailRow label="Email" value={selected.email} />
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
