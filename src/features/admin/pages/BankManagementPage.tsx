import { useMemo, useState } from 'react'
import { Building2, CheckCircle2, Eye, Landmark, Pencil, Plus, Power, Users } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { DetailPanel, DetailRow } from '@/features/admin/components/DetailPanel'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { banks as seedBanks, branches } from '@/services/mockDataService'
import type { Bank } from '@/types'

const theme = MODULE_THEMES.banks

export function BankManagementPage() {
  const [search, setSearch] = useState('')
  const [items, setItems] = useState<Bank[]>(seedBanks)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '',
    code: '',
    contactEmail: '',
    contactPhone: '',
    address: '',
  })

  const rows = useMemo(
    () =>
      items.filter((bank) =>
        `${bank.name} ${bank.code} ${bank.contactEmail}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [items, search],
  )

  const selected = items.find((bank) => bank.id === selectedId) ?? null
  const selectedBranches = branches.filter((branch) => branch.bankId === selectedId)
  const activeCount = items.filter((b) => b.status === 'Active').length
  const totalBranches = items.reduce((s, b) => s + b.branches, 0)
  const totalCustomers = items.reduce((s, b) => s + b.customers, 0)

  const toggleStatus = (id: string) => {
    setItems((prev) =>
      prev.map((bank) =>
        bank.id === id ? { ...bank, status: bank.status === 'Active' ? 'Inactive' : 'Active' } : bank,
      ),
    )
  }

  const addBank = () => {
    if (!form.name.trim() || !form.code.trim() || !form.contactEmail.trim()) return
    const next: Bank = {
      id: `BNK${String(items.length + 1).padStart(3, '0')}`,
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      contactEmail: form.contactEmail.trim(),
      contactPhone: form.contactPhone.trim() || 'N/A',
      address: form.address.trim() || 'N/A',
      status: 'Active',
      branches: 0,
      customers: 0,
    }
    setItems((prev) => [next, ...prev])
    setForm({ name: '', code: '', contactEmail: '', contactPhone: '', address: '' })
    setShowForm(false)
    setSelectedId(next.id)
  }

  return (
    <div>
      <PageHeader
        title="Bank Management"
        subtitle="Register and monitor participating banks on the centralized platform."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
        actions={
          <PrimaryActionButton toneClassName={`${theme.button} shadow-lg`} onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" />
            Add Bank
          </PrimaryActionButton>
        }
      />

      <ModuleStatCards
        stats={[
          { label: 'Banks', value: items.length, hint: 'Participating', tone: 'emerald', icon: <Building2 className="h-5 w-5" /> },
          { label: 'Active', value: activeCount, hint: `${items.length - activeCount} inactive`, tone: 'teal', icon: <CheckCircle2 className="h-5 w-5" /> },
          { label: 'Branches', value: totalBranches, hint: 'Network footprint', tone: 'blue', icon: <Landmark className="h-5 w-5" /> },
          { label: 'Customers', value: totalCustomers.toLocaleString('en-IN'), hint: 'Across banks', tone: 'violet', icon: <Users className="h-5 w-5" /> },
        ]}
      />

      {showForm ? (
        <ModuleCard className={`mb-5 border-2 ${theme.border} bg-gradient-to-br ${theme.soft}`}>
          <h2 className="mb-4 text-lg font-bold text-[#142544]">Register Participating Bank</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ['name', 'Bank Name'],
                ['code', 'Bank Code'],
                ['contactEmail', 'Contact Email'],
                ['contactPhone', 'Contact Phone'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="text-sm">
                <span className="mb-1.5 block font-medium text-[#475569]">{label}</span>
                <input
                  value={form[key]}
                  onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                  className="w-full rounded-xl border border-[#E8EEF7] bg-white px-3 py-2.5 outline-none focus:border-emerald-500"
                />
              </label>
            ))}
            <label className="text-sm sm:col-span-2">
              <span className="mb-1.5 block font-medium text-[#475569]">Address</span>
              <input
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                className="w-full rounded-xl border border-[#E8EEF7] bg-white px-3 py-2.5 outline-none focus:border-emerald-500"
              />
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <PrimaryActionButton toneClassName={`${theme.button} shadow-lg`} onClick={addBank}>
              Save Bank
            </PrimaryActionButton>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-[#E8EEF7] bg-white px-4 py-2.5 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </ModuleCard>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        <ModuleCard>
          <ModuleToolbar search={search} onSearchChange={setSearch} placeholder="Search banks by name or code" />
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            selectedKey={selectedId}
            onRowClick={(row) => setSelectedId(row.id)}
            columns={[
              {
                key: 'name',
                header: 'Bank',
                render: (row) => (
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-emerald-600" />
                    <div>
                      <p className="font-medium">{row.name}</p>
                      <p className="text-xs text-[#94A3B8]">{row.code}</p>
                    </div>
                  </div>
                ),
              },
              { key: 'contact', header: 'Contact', render: (row) => row.contactEmail },
              { key: 'branches', header: 'Branches', render: (row) => row.branches },
              { key: 'customers', header: 'Customers', render: (row) => row.customers },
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
                      className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedId(row.id)
                      }}
                      aria-label="View bank"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-violet-600 hover:bg-violet-50"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedId(row.id)
                      }}
                      aria-label="Edit bank"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className={`rounded-lg p-1.5 ${row.status === 'Active' ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleStatus(row.id)
                      }}
                      aria-label="Toggle bank status"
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
          title="Bank Details"
          emptyText="Select a bank to view details."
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
                {selected.status === 'Active' ? 'Deactivate Bank' : 'Activate Bank'}
              </PrimaryActionButton>
            ) : null
          }
        >
          {selected ? (
            <>
              <DetailRow label="Name" value={selected.name} />
              <DetailRow label="Code" value={selected.code} />
              <DetailRow label="Email" value={selected.contactEmail} />
              <DetailRow label="Phone" value={selected.contactPhone} />
              <DetailRow label="Address" value={selected.address} />
              <DetailRow label="Branches" value={selected.branches} />
              <DetailRow label="Customers" value={selected.customers} />
              <DetailRow
                label="Status"
                value={<StatusBadge label={selected.status} tone={selected.status === 'Active' ? 'success' : 'neutral'} />}
              />
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-sm">
                <p className="mb-2 font-semibold text-[#142544]">Associated Branches</p>
                {selectedBranches.length === 0 ? (
                  <p className="text-[#94A3B8]">No branches linked yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {selectedBranches.map((branch) => (
                      <li key={branch.id} className="rounded-lg bg-white px-3 py-2">
                        {branch.name} · {branch.code}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : null}
        </DetailPanel>
      </div>
    </div>
  )
}
