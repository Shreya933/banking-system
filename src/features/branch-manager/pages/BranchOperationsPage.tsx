import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DataTable } from '@/features/admin/components/DataTable'
import { useAuth } from '@/features/auth/context/AuthContext'
import { employees, getBranchById, getBankById } from '@/services/mockDataService'
import { formatCurrencyINR } from '@/utils/format'

export function BranchOperationsPage() {
  const { user } = useAuth()
  const branch = getBranchById(user?.branchId)
  const bank = getBankById(user?.bankId)
  const staff = employees.filter((item) => item.branchId === user?.branchId)

  return (
    <div>
      <PageHeader
        title="Branch Operations"
        subtitle="Operational overview for your assigned bank branch only."
      />
      <div className="mb-5 grid gap-5 lg:grid-cols-3">
        <ModuleCard className="lg:col-span-2">
          <h2 className="mb-4 text-lg font-bold">Branch Information</h2>
          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            <p><span className="text-[#64748B]">Branch:</span> {branch?.name}</p>
            <p><span className="text-[#64748B]">Code:</span> {branch?.code}</p>
            <p><span className="text-[#64748B]">Bank:</span> {bank?.name}</p>
            <p><span className="text-[#64748B]">Manager:</span> {branch?.manager}</p>
            <p><span className="text-[#64748B]">Address:</span> {branch?.address}</p>
            <p><span className="text-[#64748B]">Hours:</span> {branch?.hours}</p>
            <StatusBadge label={branch?.status ?? 'Unknown'} tone="success" />
          </div>
        </ModuleCard>
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold">Daily Operations</h2>
          <div className="space-y-3 text-sm">
            <div className="rounded-xl bg-[#F8FAFC] px-3 py-3">Deposits today: {formatCurrencyINR(1850000)}</div>
            <div className="rounded-xl bg-[#F8FAFC] px-3 py-3">Withdrawals today: {formatCurrencyINR(920000)}</div>
            <div className="rounded-xl bg-[#F8FAFC] px-3 py-3">Counters open: 6 / 6</div>
            <div className="rounded-xl bg-[#F8FAFC] px-3 py-3">Pending KYC: 4</div>
          </div>
        </ModuleCard>
      </div>
      <ModuleCard>
        <h2 className="mb-4 text-lg font-bold">Branch Staff</h2>
        <DataTable
          rows={staff}
          rowKey={(row) => row.id}
          columns={[
            { key: 'id', header: 'ID', render: (row) => row.id },
            { key: 'name', header: 'Name', render: (row) => row.name },
            { key: 'designation', header: 'Designation', render: (row) => row.designation },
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
    </div>
  )
}
