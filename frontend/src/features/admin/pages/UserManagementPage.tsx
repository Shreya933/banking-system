import { useMemo, useState } from 'react'
import { Eye, Pencil, Plus, Power, UserCheck, UserX, Users } from 'lucide-react'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { ModuleWorkspace } from '@/features/admin/components/ModuleWorkspace'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useModuleActions } from '@/features/admin/context/ModuleChromeContext'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { createPlatformUser, setUserStatus } from '@/services/platformApi'

const theme = MODULE_THEMES.users

function roleTone(role: string) {
  const r = role.toLowerCase()
  if (r.includes('admin')) return 'danger' as const
  if (r.includes('manager')) return 'info' as const
  if (r.includes('employee') || r.includes('staff')) return 'warning' as const
  return 'success' as const
}

export function UserManagementPage() {
  const { user } = useAuth()
  const { state } = usePlatform()
  const rowsState = state.users
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'Customer',
    bankId: state.banks[0]?.id ?? '',
    branchId: state.branches[0]?.id ?? '',
  })

  useModuleActions(
    <PrimaryActionButton toneClassName={theme.button} onClick={() => setShowAdd((v) => !v)}>
      <Plus className="h-4 w-4" />
      Add User
    </PrimaryActionButton>,
  )

  const branchOptions = useMemo(
    () => state.branches.filter((b) => b.bankId === form.bankId),
    [state.branches, form.bankId],
  )

  const rows = useMemo(
    () =>
      rowsState.filter((row) => {
        const matchesSearch = `${row.name} ${row.email} ${row.id} ${row.bankName}`
          .toLowerCase()
          .includes(search.toLowerCase())
        const matchesStatus = status === 'All' || row.status === status
        return matchesSearch && matchesStatus
      }),
    [rowsState, search, status],
  )

  const selected = rowsState.find((row) => row.id === selectedId)
  const activeCount = rowsState.filter((u) => u.status === 'Active').length
  const inactiveCount = rowsState.length - activeCount
  const bankCount = new Set(rowsState.map((u) => u.bankName)).size

  const toggleStatus = (id: string) => {
    if (!user) return
    const target = rowsState.find((u) => u.id === id)
    if (!target) return
    const next = target.status === 'Active' ? 'Inactive' : 'Active'
    const result = setUserStatus(user, id, next)
    setNotice(result.message)
  }

  const saveUser = () => {
    if (!user || !form.name || !form.email) return
    const result = createPlatformUser(user, {
      name: form.name,
      email: form.email,
      role: form.role,
      bankId: form.bankId,
      branchId: form.branchId || undefined,
    })
    setNotice(result.message)
    if (result.success) {
      setShowAdd(false)
      setForm((prev) => ({ ...prev, name: '', email: '' }))
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <ModuleStatCards
        stats={[
          { label: 'Total Users', value: rowsState.length, hint: `${bankCount} banks`, tone: 'blue', icon: <Users className="h-5 w-5" /> },
          { label: 'Active', value: activeCount, hint: 'Can sign in', tone: 'emerald', icon: <UserCheck className="h-5 w-5" /> },
          { label: 'Inactive', value: inactiveCount, hint: 'Access disabled', tone: 'slate', icon: <UserX className="h-5 w-5" /> },
          {
            label: 'Customers',
            value: rowsState.filter((u) => u.role === 'Customer').length,
            hint: 'Retail users',
            tone: 'violet',
            icon: <Users className="h-5 w-5" />,
          },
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
        <ModuleCard className={`border border-admin-outline-variant bg-gradient-to-br ${theme.soft}`}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1.5 block text-admin-on-surface-variant">Name</span>
              <input
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-4 py-2.5 outline-none focus:border-deep-teal focus:ring-2 focus:ring-deep-teal/20"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1.5 block text-admin-on-surface-variant">Email</span>
              <input
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                className="w-full rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-4 py-2.5 outline-none focus:border-deep-teal focus:ring-2 focus:ring-deep-teal/20"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1.5 block text-admin-on-surface-variant">Role</span>
              <select
                value={form.role}
                onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                className="w-full rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-4 py-2.5 outline-none focus:border-deep-teal"
              >
                <option>Customer</option>
                <option>Branch Manager</option>
                <option>Employee</option>
                {/* System Administrator is singleton — provisioned only via platform bootstrap */}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1.5 block text-admin-on-surface-variant">Bank</span>
              <select
                value={form.bankId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    bankId: e.target.value,
                    branchId:
                      state.branches.find((b) => b.bankId === e.target.value)?.id ?? '',
                  }))
                }
                className="w-full rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-4 py-2.5 outline-none focus:border-deep-teal"
              >
                {state.banks.map((bank) => (
                  <option key={bank.id} value={bank.id}>
                    {bank.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="mb-1.5 block text-admin-on-surface-variant">Branch</span>
              <select
                value={form.branchId}
                onChange={(e) => setForm((prev) => ({ ...prev, branchId: e.target.value }))}
                className="w-full rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-4 py-2.5 outline-none focus:border-deep-teal"
              >
                {branchOptions.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <PrimaryActionButton className="mt-4" toneClassName={theme.button} onClick={saveUser}>
            Save User
          </PrimaryActionButton>
        </ModuleCard>
      ) : null}

      <ModuleWorkspace
        main={
          <ModuleCard>
            <ModuleToolbar
              search={search}
              onSearchChange={setSearch}
              placeholder="Search users by name, email, bank or ID"
              filters={
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="h-[42px] rounded-full border border-admin-outline-variant bg-admin-surface-lowest px-4 text-sm outline-none focus:border-deep-teal"
                >
                  <option>All</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              }
            />
            <DataTable
              rows={rows}
              rowKey={(row) => row.id}
              selectedKey={selectedId}
              onRowClick={(row) => setSelectedId(row.id)}
              columns={[
                { key: 'id', header: 'User ID', render: (row) => row.id },
                { key: 'name', header: 'Name', render: (row) => <span className="font-medium">{row.name}</span> },
                { key: 'email', header: 'Email', render: (row) => row.email },
                { key: 'role', header: 'Role', render: (row) => <StatusBadge label={row.role} tone={roleTone(row.role)} /> },
                { key: 'bank', header: 'Bank', render: (row) => row.bankName },
                { key: 'branch', header: 'Branch', render: (row) => row.branch },
                {
                  key: 'status',
                  header: 'Status',
                  render: (row) => (
                    <StatusBadge label={row.status} tone={row.status === 'Active' ? 'success' : 'neutral'} />
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (row) => (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="View user"
                        className="rounded-lg p-1.5 text-deep-teal hover:bg-admin-secondary-container"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedId(row.id)
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Edit user"
                        className="rounded-lg p-1.5 text-admin-on-surface-variant hover:bg-admin-surface-low"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedId(row.id)
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Toggle user status"
                        className={`rounded-lg p-1.5 ${row.status === 'Active' ? 'text-admin-error hover:bg-red-50' : 'text-admin-on-positive hover:bg-admin-positive'}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleStatus(row.id)
                        }}
                      >
                        <Power className="h-4 w-4" />
                      </button>
                    </div>
                  ),
                },
              ]}
            />
          </ModuleCard>
        }
        detail={
          <DetailPanel
            title="User Details"
            emptyText="Select a user to view details."
            accentClassName={theme.bar}
            hasSelection={Boolean(selected)}
            footer={
              selected ? (
                <PrimaryActionButton
                  className="w-full justify-center"
                  toneClassName={
                    selected.status === 'Active'
                      ? 'bg-admin-error hover:bg-red-700 text-white'
                      : theme.button
                  }
                  onClick={() => toggleStatus(selected.id)}
                >
                  <Power className="h-4 w-4" />
                  {selected.status === 'Active' ? 'Deactivate User' : 'Activate User'}
                </PrimaryActionButton>
              ) : null
            }
          >
            {selected ? (
              <>
                <DetailRow label="ID" value={selected.id} />
                <DetailRow label="Name" value={selected.name} />
                <DetailRow label="Email" value={selected.email} />
                <DetailRow label="Role" value={<StatusBadge label={selected.role} tone={roleTone(selected.role)} />} />
                <DetailRow label="Bank" value={selected.bankName} />
                <DetailRow label="Branch" value={selected.branch} />
                <DetailRow
                  label="Status"
                  value={<StatusBadge label={selected.status} tone={selected.status === 'Active' ? 'success' : 'neutral'} />}
                />
              </>
            ) : null}
          </DetailPanel>
        }
      />
    </div>
  )
}
