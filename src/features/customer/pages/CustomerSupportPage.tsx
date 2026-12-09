import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DataTable } from '@/features/admin/components/DataTable'
import { useAuth } from '@/features/auth/context/AuthContext'
import { complaints as seed } from '@/services/mockDataService'

export function CustomerSupportPage() {
  const { user } = useAuth()
  const [items, setItems] = useState(seed.filter((item) => item.customerId === user?.customerId))
  const [form, setForm] = useState({ category: 'Payments', subject: '', description: '' })

  return (
    <div>
      <PageHeader title="Support" subtitle="Create tickets and track complaint resolution." />
      <ModuleCard className="mb-5">
        <h2 className="mb-4 text-lg font-bold">Create Support Ticket</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <select value={form.category} onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))} className="rounded-xl border border-[#E8EEF7] px-3 py-2.5 text-sm">
            <option>Payments</option>
            <option>Cards</option>
            <option>Loans</option>
            <option>Account</option>
          </select>
          <input value={form.subject} onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))} placeholder="Subject" className="rounded-xl border border-[#E8EEF7] px-3 py-2.5 text-sm" />
          <textarea value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} placeholder="Describe your issue" rows={3} className="rounded-xl border border-[#E8EEF7] px-3 py-2.5 text-sm sm:col-span-2" />
        </div>
        <button
          type="button"
          className="mt-4 rounded-xl bg-[#1677F2] px-4 py-2.5 text-sm font-semibold text-white"
          onClick={() => {
            if (!form.subject.trim()) return
            setItems((prev) => [{
              id: `CP${Date.now().toString().slice(-4)}`,
              bankId: user?.bankId ?? 'BNK001',
              bankName: 'Horizon Trust Bank',
              customerId: user?.customerId ?? 'CUS001',
              customer: user?.name ?? 'Customer',
              subject: form.subject,
              category: form.category,
              priority: 'Medium',
              status: 'Open',
              updated: 'Just now',
            }, ...prev])
            setForm({ category: 'Payments', subject: '', description: '' })
          }}
        >
          Submit Ticket
        </button>
      </ModuleCard>
      <ModuleCard>
        <h2 className="mb-4 text-lg font-bold">Support History</h2>
        <DataTable
          rows={items}
          rowKey={(row) => row.id}
          columns={[
            { key: 'id', header: 'Ticket ID', render: (row) => row.id },
            { key: 'category', header: 'Category', render: (row) => row.category },
            { key: 'subject', header: 'Subject', render: (row) => row.subject },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge label={row.status} tone={row.status === 'Resolved' ? 'success' : 'warning'} /> },
            { key: 'updated', header: 'Updated', render: (row) => row.updated },
          ]}
        />
      </ModuleCard>
    </div>
  )
}
