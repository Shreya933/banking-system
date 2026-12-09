import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { useAuth } from '@/features/auth/context/AuthContext'
import { getBankById, getBranchById } from '@/services/mockDataService'

export function ManagerSettingsPage() {
  const { user } = useAuth()
  const branch = getBranchById(user?.branchId)
  const bank = getBankById(user?.bankId)
  const [prefs, setPrefs] = useState({ emailAlerts: true, smsAlerts: true, loanAlerts: true })
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' })

  return (
    <div>
      <PageHeader title="Settings" subtitle="Branch profile and manager preferences. No global platform settings." />
      <div className="grid gap-5 xl:grid-cols-2">
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold">Branch Profile</h2>
          <div className="space-y-2 text-sm">
            <p>Bank: {bank?.name}</p>
            <p>Branch: {branch?.name}</p>
            <p>Code: {branch?.code}</p>
            <p>Address: {branch?.address}</p>
            <p>Hours: {branch?.hours}</p>
          </div>
        </ModuleCard>
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold">Manager Profile</h2>
          <div className="space-y-2 text-sm">
            <p>Name: {user?.name}</p>
            <p>Email: {user?.email}</p>
            <p>Role: Branch Manager</p>
          </div>
        </ModuleCard>
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold">Notification Preferences</h2>
          {Object.entries(prefs).map(([key, value]) => (
            <label key={key} className="mb-3 flex items-center justify-between rounded-xl border border-[#E8EEF7] px-4 py-3 text-sm">
              <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
              <input type="checkbox" checked={value} onChange={(e) => setPrefs((prev) => ({ ...prev, [key]: e.target.checked }))} className="accent-[#1677F2]" />
            </label>
          ))}
        </ModuleCard>
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold">Password Settings</h2>
          <div className="space-y-3">
            {(['current', 'next', 'confirm'] as const).map((key) => (
              <input key={key} type="password" placeholder={key} value={password[key]} onChange={(e) => setPassword((prev) => ({ ...prev, [key]: e.target.value }))} className="w-full rounded-xl border border-[#E8EEF7] px-3 py-2.5 text-sm" />
            ))}
            <button type="button" className="rounded-xl bg-[#1677F2] px-4 py-2.5 text-sm font-semibold text-white" onClick={() => window.alert('Password updated (demo only).')}>Save Password</button>
          </div>
        </ModuleCard>
      </div>
    </div>
  )
}
