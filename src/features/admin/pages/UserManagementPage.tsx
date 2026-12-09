import { useMemo, useState } from 'react'
import { Eye, Pencil, Plus, Power, UserCheck, UserX, Users } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { users } from '@/features/admin/data/moduleData'

const theme = MODULE_THEMES.users

function roleTone(role: string) {
  const r = role.toLowerCase()
  if (r.includes('admin')) return 'danger' as const
  if (r.includes('manager')) return 'info' as const
  if (r.includes('employee') || r.includes('staff')) return 'warning' as const
  return 'success' as const
}

export function UserManagementPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [rowsState, setRowsState] = useState(users)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'Customer',
    bankName: 'Horizon Trust Bank',
    branch: 'Pune Camp',
  })

  const rows = useMemo(
    () =>
      rowsState.filter((user) => {
        const matchesSearch = `${user.name} ${user.email} ${user.id} ${user.bankName}`
          .toLowerCase()
          .includes(search.toLowerCase())
        const matchesStatus = status === 'All' || user.status === status
        return matchesSearch && matchesStatus
      }),
    [rowsState, search, status],
  )

  const selected = rowsState.find((user) => user.id === selectedId)
  const activeCount = rowsState.filter((u) => u.status === 'Active').length
  const inactiveCount = rowsState.length - activeCount
  const bankCount = new Set(rowsState.map((u) => u.bankName)).size

  const toggleStatus = (id: string) =>
    setRowsState((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: item.status === 'Active' ? 'Inactive' : 'Active' } : item,
      ),
    )

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle="Manage platform users across participating banks and roles."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
        actions={
          <PrimaryActionButton toneClassName={`${theme.button} shadow-lg`} onClick={() => setShowAdd((v) => !v)}>
            <Plus className="h-4 w-4" />
            Add User
          </PrimaryActionButton>
        }
      />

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

      {showAdd ? (
        <ModuleCard className={`mb-5 border-2 ${theme.border} bg-gradient-to-br ${theme.soft}`}>
          <div className="grid gap-3 sm:grid-cols-2">
            {(['name', 'email', 'role', 'bankName', 'branch'] as const).map((key) => (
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
              if (!form.name || !form.email) return
              setRowsState((prev) => [
                {
                  id: `USR${String(prev.length + 1).padStart(3, '0')}`,
                  name: form.name,
                  email: form.email,
                  role: form.role,
                  bankId: 'BNK001',
                  bankName: form.bankName,
                  branchId: 'BR-HT-001',
                  branch: form.branch,
                  status: 'Active',
                },
                ...prev,
              ])
              setShowAdd(false)
            }}
          >
            Save User
          </PrimaryActionButton>
        </ModuleCard>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.5fr_0.7fr]">
        <ModuleCard>
          <ModuleToolbar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search users by name, email, bank or ID"
            filters={
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-xl border border-[#E8EEF7] bg-white px-3 py-2.5 text-sm"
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
                  <div className="flex gap-1">
                    <button
                      type="button"
                      aria-label="View user"
                      className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50"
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
                      className="rounded-lg p-1.5 text-violet-600 hover:bg-violet-50"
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
                      className={`rounded-lg p-1.5 ${row.status === 'Active' ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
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
                    ? 'bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-600/25'
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/25'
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
      </div>
    </div>
  )
}
