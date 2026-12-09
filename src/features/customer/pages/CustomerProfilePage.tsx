import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useAuth } from '@/features/auth/context/AuthContext'
import { getBankById, getBranchById, kycRequests } from '@/services/mockDataService'

export function CustomerProfilePage() {
  const { user } = useAuth()
  const bank = getBankById(user?.bankId)
  const branch = getBranchById(user?.branchId)
  const kyc = kycRequests.find((item) => item.customerId === user?.customerId)
  const [profile, setProfile] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    mobile: '9876543210',
    address: 'Pune, Maharashtra',
    dob: '1994-05-12',
  })

  return (
    <div>
      <PageHeader title="Profile" subtitle="Your personal banking profile and security settings." />
      <div className="grid gap-5 xl:grid-cols-2">
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold">Personal Details</h2>
          <div className="space-y-3">
            {([['name', 'Full Name'], ['email', 'Email'], ['mobile', 'Mobile'], ['dob', 'Date of Birth'], ['address', 'Address']] as const).map(([key, label]) => (
              <label key={key} className="block text-sm">
                <span className="mb-1.5 block text-[#64748B]">{label}</span>
                <input value={profile[key]} onChange={(e) => setProfile((prev) => ({ ...prev, [key]: e.target.value }))} className="w-full rounded-xl border border-[#E8EEF7] px-3 py-2.5" />
              </label>
            ))}
            <button type="button" className="rounded-xl bg-[#1677F2] px-4 py-2.5 text-sm font-semibold text-white" onClick={() => window.alert('Profile updated (demo).')}>Save Profile</button>
          </div>
        </ModuleCard>
        <div className="space-y-5">
          <ModuleCard>
            <h2 className="mb-3 text-lg font-bold">Bank Information</h2>
            <div className="space-y-2 text-sm">
              <p>Customer ID: {user?.customerId}</p>
              <p>Bank: {bank?.name}</p>
              <p>Branch: {branch?.name}</p>
              <StatusBadge label={kyc?.status ?? 'Pending'} tone={kyc?.status === 'Approved' ? 'success' : 'warning'} />
            </div>
          </ModuleCard>
          <ModuleCard>
            <h2 className="mb-3 text-lg font-bold">Change Password</h2>
            <div className="space-y-3">
              <input type="password" placeholder="Current password" className="w-full rounded-xl border border-[#E8EEF7] px-3 py-2.5 text-sm" />
              <input type="password" placeholder="New password" className="w-full rounded-xl border border-[#E8EEF7] px-3 py-2.5 text-sm" />
              <button type="button" className="rounded-xl border border-[#E8EEF7] px-4 py-2.5 text-sm font-semibold" onClick={() => window.alert('Password changed (demo).')}>Update Password</button>
            </div>
          </ModuleCard>
        </div>
      </div>
    </div>
  )
}
