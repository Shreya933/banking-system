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
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { createEmployee } from '@/services/platformApi'

const theme = MODULE_THEMES.employees

export function EmployeeManagementPage() {
  const { user } = useAuth()
  const { state } = usePlatform()
  const items = state.employees
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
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
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Employee Management"
        subtitle="Staff records across participating banks and branches."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
        actions={
          <PrimaryActionButton toneClassName={`${theme.button}`} onClick={() => setShowAdd((v) => !v)}>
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
            {(['name', 'designation', 'email', 'bankName', 'branch'] as const).map((key) => (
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
              if (!user || !form.name.trim() || !form.email.trim()) return
              const bank = state.banks.find((b) => b.name === form.bankName) ?? state.banks[0]
              const branch =
                state.branches.find((b) => b.name === form.branch && b.bankId === bank?.id) ??
                state.branches.find((b) => b.bankId === bank?.id)
              if (!bank || !branch) {
                setNotice('Select a valid bank and branch.')
                return
              }
              const result = createEmployee(user, {
                name: form.name.trim(),
                email: form.email.trim(),
                designation: form.designation.trim() || 'Staff',
                bankId: bank.id,
                branchId: branch.id,
              })
              setNotice(result.message)
              if (result.success) {
                setSelectedId(result.data.id)
                setForm({ name: '', designation: '', email: '', bankName: form.bankName, branch: form.branch })
                setShowAdd(false)
              }
            }}
          >
            Save Employee
          </PrimaryActionButton>
        </ModuleCard>
      ) : null}

      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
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
