import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { ProfileAvatarButton } from '@/components/common/ProfileAvatarButton'
import { StatusBadge } from '@/components/common/StatusBadge'
import { CustomerStatusBanners } from '@/features/customer/components/CustomerStatusBanners'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useMembership } from '@/features/platform/hooks/useMembership'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { changePassword } from '@/services/authService'
import { getCustomerProfile, updateCustomerProfile } from '@/services/platformApi'

export function CustomerProfilePage() {
  const { user } = useAuth()
  const { data } = usePlatform()
  const { brand } = useMembership()
  const bank = data.banks.find((b) => b.id === user?.bankId)
  const branch = data.branches.find((b) => b.id === user?.branchId)
  const kyc = data.kycRequests.find((item) => item.customerId === user?.customerId)
  const stored = user ? getCustomerProfile(user) : null

  const [profile, setProfile] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    mobile: stored?.mobile ?? '',
    address: stored?.address ?? '',
    dob: stored?.dob ?? '',
  })
  const [alerts, setAlerts] = useState({
    alertSms: stored?.alertSms ?? true,
    alertEmail: stored?.alertEmail ?? true,
    alertPush: stored?.alertPush ?? true,
    hideBalances: stored?.hideBalances ?? false,
  })
  const [passwords, setPasswords] = useState({ current: '', next: '' })
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    const next = getCustomerProfile(user)
    setProfile((prev) => ({
      ...prev,
      name: user.name,
      email: user.email,
      mobile: next.mobile,
      address: next.address,
      dob: next.dob,
    }))
    setAlerts({
      alertSms: next.alertSms,
      alertEmail: next.alertEmail,
      alertPush: next.alertPush,
      hideBalances: next.hideBalances,
    })
  }, [user, data.revisedAt])

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Profile" subtitle="Personal details, alert preferences, KYC status, and password." />
      <CustomerStatusBanners />
      {notice ? (
        <div className="rounded-xl border border-admin-outline-variant bg-admin-surface-low px-4 py-2.5 text-sm">
          {notice}
        </div>
      ) : null}
      <div className="grid items-stretch gap-5 xl:grid-cols-2">
        <ModuleCard>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Personal Details</h2>
          <div className="mb-5 flex items-center gap-4">
            <ProfileAvatarButton size="lg" primaryColor={brand.primary} />
            <div className="min-w-0">
              <p className="font-semibold text-admin-on-surface">{user?.name}</p>
              <p className="text-sm text-admin-on-surface-variant">
                Click the photo to upload or remove your profile picture.
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {(
              [
                ['name', 'Full Name', true],
                ['email', 'Email', true],
                ['mobile', 'Mobile', false],
                ['dob', 'Date of Birth', false],
                ['address', 'Address', false],
              ] as const
            ).map(([key, label, readOnly]) => (
              <label key={key} className="block text-sm text-admin-on-surface">
                <span className="mb-1.5 block text-admin-on-surface-variant">{label}</span>
                <input
                  value={profile[key]}
                  readOnly={readOnly}
                  onChange={(e) => setProfile((prev) => ({ ...prev, [key]: e.target.value }))}
                  className="w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5 read-only:bg-admin-surface-low"
                />
              </label>
            ))}
            <PrimaryActionButton
              onClick={() => {
                if (!user) return
                const result = updateCustomerProfile(user, {
                  mobile: profile.mobile,
                  address: profile.address,
                  dob: profile.dob,
                })
                setNotice(result.message)
              }}
            >
              Save Profile
            </PrimaryActionButton>
          </div>
        </ModuleCard>
        <div className="flex flex-col gap-5">
          <ModuleCard>
            <h2 className="mb-3 text-lg font-bold text-admin-on-surface">Bank Information</h2>
            <div className="space-y-2 text-sm text-admin-on-surface">
              <p>Customer ID: {user?.customerId}</p>
              <p>Bank: {bank?.name}</p>
              <p>Branch: {branch?.name}</p>
              <StatusBadge
                label={kyc?.status ?? 'Pending'}
                tone={kyc?.status === 'Approved' ? 'success' : 'warning'}
              />
            </div>
          </ModuleCard>
          <ModuleCard>
            <h2 className="mb-3 text-lg font-bold text-admin-on-surface">Alert preferences</h2>
            <div className="space-y-2 text-sm">
              {(
                [
                  ['alertSms', 'SMS alerts'],
                  ['alertEmail', 'Email alerts'],
                  ['alertPush', 'Push alerts'],
                  ['hideBalances', 'Hide balances by default'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={alerts[key]}
                    onChange={(e) => setAlerts((prev) => ({ ...prev, [key]: e.target.checked }))}
                  />
                  {label}
                </label>
              ))}
              <PrimaryActionButton
                className="mt-2"
                onClick={() => {
                  if (!user) return
                  setNotice(updateCustomerProfile(user, alerts).message)
                }}
              >
                Save preferences
              </PrimaryActionButton>
            </div>
          </ModuleCard>
          <ModuleCard>
            <h2 className="mb-3 text-lg font-bold text-admin-on-surface">Change Password</h2>
            <div className="space-y-3">
              <input
                type="password"
                placeholder="Current password"
                value={passwords.current}
                onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
                className="w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5 text-sm"
              />
              <input
                type="password"
                placeholder="New password (min 8 chars)"
                value={passwords.next}
                onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))}
                className="w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2.5 text-sm"
              />
              <PrimaryActionButton
                toneClassName="border border-admin-outline-variant bg-admin-surface-lowest text-admin-on-surface hover:bg-admin-surface-low shadow-none"
                onClick={async () => {
                  if (!user) return
                  try {
                    await changePassword(user.email, passwords.current, passwords.next)
                    setNotice('Password updated successfully.')
                    setPasswords({ current: '', next: '' })
                  } catch (err) {
                    setNotice(err instanceof Error ? err.message : 'Password change failed.')
                  }
                }}
              >
                Update Password
              </PrimaryActionButton>
            </div>
          </ModuleCard>
        </div>
      </div>
    </div>
  )
}
