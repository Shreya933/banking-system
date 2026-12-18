import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'

export function ManagerSettingsPage() {
  const { user } = useAuth()
  const { data } = usePlatform()
  const branch = data.branches.find((b) => b.id === user?.branchId)
  const bank = data.banks.find((b) => b.id === user?.bankId)
  const [prefs, setPrefs] = useState({ emailAlerts: true, smsAlerts: true, loanAlerts: true })
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' })

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Settings"
        subtitle="Branch profile and manager preferences. No global platform settings."
      />

      <div className="grid items-stretch gap-5 xl:grid-cols-2">
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Branch Profile</h2>
          <div className="space-y-2 text-sm text-admin-on-surface">
            <p>
              <span className="text-admin-on-surface-variant">Bank:</span> {bank?.name}
            </p>
            <p>
              <span className="text-admin-on-surface-variant">Branch:</span> {branch?.name}
            </p>
            <p>
              <span className="text-admin-on-surface-variant">Code:</span> {branch?.code}
            </p>
            <p>
              <span className="text-admin-on-surface-variant">Address:</span> {branch?.address}
            </p>
            <p>
              <span className="text-admin-on-surface-variant">Hours:</span> {branch?.hours}
            </p>
          </div>
        </ModuleCard>

        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Manager Profile</h2>
          <div className="space-y-2 text-sm text-admin-on-surface">
            <p>
              <span className="text-admin-on-surface-variant">Name:</span> {user?.name}
            </p>
            <p>
              <span className="text-admin-on-surface-variant">Email:</span> {user?.email}
            </p>
            <p>
              <span className="text-admin-on-surface-variant">Role:</span> Branch Manager
            </p>
          </div>
        </ModuleCard>

        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Notification Preferences</h2>
          {Object.entries(prefs).map(([key, value]) => (
            <label
              key={key}
              className="mb-3 flex items-center justify-between rounded-xl border border-admin-outline-variant px-4 py-3 text-sm text-admin-on-surface"
            >
              <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
              <input
                type="checkbox"
                checked={value}
                onChange={(e) => setPrefs((prev) => ({ ...prev, [key]: e.target.checked }))}
                className="accent-deep-teal"
              />
            </label>
          ))}
        </ModuleCard>

        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Password Settings</h2>
          <div className="space-y-3">
            {(['current', 'next', 'confirm'] as const).map((key) => (
              <input
                key={key}
                type="password"
                placeholder={key}
                value={password[key]}
                onChange={(e) => setPassword((prev) => ({ ...prev, [key]: e.target.value }))}
                className="w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5 text-sm text-admin-on-surface"
              />
            ))}
            <PrimaryActionButton
              onClick={() => window.alert('Password updated (demo only).')}
            >
              Save Password
            </PrimaryActionButton>
          </div>
        </ModuleCard>
      </div>
    </div>
  )
}
