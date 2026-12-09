import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DataTable } from '@/features/admin/components/DataTable'
import { useAuth } from '@/features/auth/context/AuthContext'
import { loans as seed } from '@/services/mockDataService'
import { formatCurrencyINR } from '@/utils/format'

export function CustomerLoansPage() {
  const { user } = useAuth()
  const [items, setItems] = useState(seed.filter((loan) => loan.customerId === user?.customerId))
  const [form, setForm] = useState({ category: 'Personal Loan', amount: '100000' })

  return (
    <div>
      <PageHeader title="Loans" subtitle="Eligibility, existing loans and application tracking." />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {['Personal Loan', 'Home Loan', 'Education Loan', 'Vehicle Loan'].map((type) => (
          <ModuleCard key={type}>
            <p className="font-semibold">{type}</p>
            <p className="mt-2 text-sm text-[#64748B]">Eligible up to {formatCurrencyINR(500000)}</p>
          </ModuleCard>
        ))}
      </div>
      <ModuleCard className="mb-5">
        <h2 className="mb-4 text-lg font-bold">Apply for Loan</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <select value={form.category} onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))} className="rounded-xl border border-[#E8EEF7] px-3 py-2.5 text-sm">
            <option>Personal Loan</option>
            <option>Home Loan</option>
            <option>Education Loan</option>
            <option>Vehicle Loan</option>
          </select>
          <input value={form.amount} onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))} className="rounded-xl border border-[#E8EEF7] px-3 py-2.5 text-sm" />
        </div>
        <button
          type="button"
          className="mt-4 rounded-xl bg-[#1677F2] px-4 py-2.5 text-sm font-semibold text-white"
          onClick={() => {
            const amount = Number(form.amount)
            if (!amount) return
            setItems((prev) => [{
              id: `LN-DEMO-${Date.now()}`,
              bankId: user?.bankId ?? 'BNK001',
              bankName: 'Horizon Trust Bank',
              customerId: user?.customerId ?? 'CUS001',
              applicant: user?.name ?? 'Customer',
              category: form.category,
              amount,
              interestRate: 11.5,
              appliedOn: '2026-12-08',
              status: 'Under Review',
              outstanding: amount,
              emi: Math.round(amount / 24),
            }, ...prev])
          }}
        >
          Submit Application
        </button>
      </ModuleCard>
      <ModuleCard>
        <h2 className="mb-4 text-lg font-bold">Existing Loans</h2>
        <DataTable
          rows={items}
          rowKey={(row) => row.id}
          columns={[
            { key: 'id', header: 'Loan ID', render: (row) => row.id },
            { key: 'category', header: 'Type', render: (row) => row.category },
            { key: 'amount', header: 'Amount', render: (row) => formatCurrencyINR(row.amount) },
            { key: 'outstanding', header: 'Outstanding', render: (row) => formatCurrencyINR(row.outstanding ?? 0) },
            { key: 'emi', header: 'EMI', render: (row) => formatCurrencyINR(row.emi ?? 0) },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge label={row.status} tone={row.status === 'Approved' ? 'success' : 'warning'} /> },
          ]}
        />
      </ModuleCard>
    </div>
  )
}
