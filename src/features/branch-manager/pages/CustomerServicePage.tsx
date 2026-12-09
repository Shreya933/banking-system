import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ModuleToolbar } from '@/features/admin/components/ModuleToolbar'
import { DataTable } from '@/features/admin/components/DataTable'
import { useAuth } from '@/features/auth/context/AuthContext'
import { accounts, complaints, kycRequests, platformUsers } from '@/services/mockDataService'

export function CustomerServicePage() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')

  const customers = useMemo(
    () =>
      platformUsers.filter(
        (item) =>
          item.role === 'Customer' &&
          item.branchId === user?.branchId &&
          (status === 'All' || item.status === status) &&
          `${item.name} ${item.email} ${item.id}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [search, status, user?.branchId],
  )

  const branchCustomerIds = new Set(
    accounts.filter((item) => item.branchId === user?.branchId).map((item) => item.customerId),
  )
  const branchComplaints = complaints.filter(
    (item) => item.bankId === user?.bankId && branchCustomerIds.has(item.customerId),
  )
  const branchKyc = kycRequests.filter(
    (item) => item.bankId === user?.bankId && branchCustomerIds.has(item.customerId),
  )

  return (
    <div>
      <PageHeader
        title="Customer Service"
        subtitle="Serve customers and requests for your assigned branch only."
      />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <ModuleCard>
          <p className="text-sm text-[#64748B]">Branch Customers</p>
          <p className="mt-1 text-2xl font-bold">{customers.length}</p>
        </ModuleCard>
        <ModuleCard>
          <p className="text-sm text-[#64748B]">Pending Requests</p>
          <p className="mt-1 text-2xl font-bold">
            {branchComplaints.filter((c) => c.status !== 'Resolved').length}
          </p>
        </ModuleCard>
        <ModuleCard>
          <p className="text-sm text-[#64748B]">Pending KYC</p>
          <p className="mt-1 text-2xl font-bold">
            {branchKyc.filter((k) => k.status === 'Pending').length}
          </p>
        </ModuleCard>
      </div>
      <ModuleCard className="mb-5">
        <ModuleToolbar search={search} onSearchChange={setSearch} placeholder="Search customers" filters={<select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-[#E8EEF7] bg-white px-3 py-2.5 text-sm"><option>All</option><option>Active</option><option>Inactive</option></select>} />
        <DataTable
          rows={customers}
          rowKey={(row) => row.id}
          columns={[
            { key: 'id', header: 'Customer ID', render: (row) => row.id },
            { key: 'name', header: 'Name', render: (row) => row.name },
            { key: 'email', header: 'Email', render: (row) => row.email },
            { key: 'branch', header: 'Branch', render: (row) => row.branch },
            { key: 'kyc', header: 'KYC', render: (row) => {
              const record = kycRequests.find((item) => item.customer === row.name)
              return <StatusBadge label={record?.status ?? 'Not Submitted'} tone={record?.status === 'Approved' ? 'success' : 'warning'} />
            } },
            {
              key: 'status',
              header: 'Status',
              render: (row) => (
                <StatusBadge label={row.status} tone={row.status === 'Active' ? 'success' : 'neutral'} />
              ),
            },
          ]}
        />
      </ModuleCard>
      <div className="grid gap-5 xl:grid-cols-2">
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold">Service Requests</h2>
          <DataTable
            rows={branchComplaints}
            rowKey={(row) => row.id}
            columns={[
              { key: 'id', header: 'Ticket', render: (row) => row.id },
              { key: 'customer', header: 'Customer', render: (row) => row.customer },
              { key: 'subject', header: 'Subject', render: (row) => row.subject },
              {
                key: 'status',
                header: 'Status',
                render: (row) => (
                  <StatusBadge
                    label={row.status}
                    tone={row.status === 'Resolved' ? 'success' : 'warning'}
                  />
                ),
              },
            ]}
          />
        </ModuleCard>
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold">KYC Alerts</h2>
          <DataTable
            rows={branchKyc}
            rowKey={(row) => row.id}
            columns={[
              { key: 'id', header: 'KYC ID', render: (row) => row.id },
              { key: 'customer', header: 'Customer', render: (row) => row.customer },
              { key: 'document', header: 'Documents', render: (row) => row.document },
              {
                key: 'status',
                header: 'Status',
                render: (row) => (
                  <StatusBadge
                    label={row.status}
                    tone={row.status === 'Approved' ? 'success' : 'warning'}
                  />
                ),
              },
            ]}
          />
        </ModuleCard>
      </div>
    </div>
  )
}
