import { useEffect, useState } from 'react'
import { BellRing, CheckCircle2, Clock, Settings, Shield, Wrench } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { updateSettings } from '@/services/platformApi'
import { formatCurrencyINR } from '@/utils/format'

const theme = MODULE_THEMES.settings

export function SettingsConfigurationPage() {
  const { user } = useAuth()
  const { state } = usePlatform()
  const [settings, setSettings] = useState({
    bankName: state.settings.platformName,
    supportEmail: state.settings.supportEmail,
    sessionTimeout: String(state.settings.sessionTimeoutMinutes),
    maxTransferLimit: String(state.settings.maxTransferLimit),
    dailyTransferLimit: String(state.settings.dailyTransferLimit),
    highValueTransferThreshold: String(state.settings.highValueTransferThreshold),
    loanApprovalLimit: String(state.settings.loanApprovalLimit),
    requireMfaForAdmin: state.settings.requireMfaForAdmin,
    allowPublicRegistration: state.settings.allowPublicRegistration,
    maintenanceMode: state.settings.maintenanceMode,
    notifyOnKyc: state.settings.notifyOnKyc,
    notifyOnTransfers: state.settings.notifyOnTransfers,
    notifyOnComplaints: state.settings.notifyOnComplaints,
  })
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setSettings({
      bankName: state.settings.platformName,
      supportEmail: state.settings.supportEmail,
      sessionTimeout: String(state.settings.sessionTimeoutMinutes),
      maxTransferLimit: String(state.settings.maxTransferLimit),
      dailyTransferLimit: String(state.settings.dailyTransferLimit),
      highValueTransferThreshold: String(state.settings.highValueTransferThreshold),
      loanApprovalLimit: String(state.settings.loanApprovalLimit),
      requireMfaForAdmin: state.settings.requireMfaForAdmin,
      allowPublicRegistration: state.settings.allowPublicRegistration,
      maintenanceMode: state.settings.maintenanceMode,
      notifyOnKyc: state.settings.notifyOnKyc,
      notifyOnTransfers: state.settings.notifyOnTransfers,
      notifyOnComplaints: state.settings.notifyOnComplaints,
    })
  }, [state.settings])

  useEffect(() => {
    if (!saved) return
    const timer = window.setTimeout(() => setSaved(false), 3000)
    return () => window.clearTimeout(timer)
  }, [saved])

  const update = (patch: Partial<typeof settings>) => {
    setSettings((s) => ({ ...s, ...patch }))
    setSaved(false)
    setError(null)
  }

  const save = () => {
    if (!user) return
    const maxTransfer = Number(settings.maxTransferLimit)
    const daily = Number(settings.dailyTransferLimit)
    const highValue = Number(settings.highValueTransferThreshold)
    const loanLimit = Number(settings.loanApprovalLimit)
    if ([maxTransfer, daily, highValue, loanLimit].some((n) => !Number.isFinite(n) || n < 0)) {
      setError('Limits must be valid non-negative numbers.')
      return
    }
    if (highValue > maxTransfer) {
      setError('High-value threshold cannot exceed the per-transfer limit.')
      return
    }
    const result = updateSettings(user, {
      platformName: settings.bankName,
      supportEmail: settings.supportEmail,
      sessionTimeoutMinutes: Number(settings.sessionTimeout) || 30,
      maxTransferLimit: maxTransfer,
      dailyTransferLimit: daily,
      highValueTransferThreshold: highValue,
      loanApprovalLimit: loanLimit,
      requireMfaForAdmin: settings.requireMfaForAdmin,
      allowPublicRegistration: settings.allowPublicRegistration,
      maintenanceMode: settings.maintenanceMode,
      notifyOnKyc: settings.notifyOnKyc,
      notifyOnTransfers: settings.notifyOnTransfers,
      notifyOnComplaints: settings.notifyOnComplaints,
    })
    if (result.success) setSaved(true)
    else setError(result.message)
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Settings & Configuration"
        subtitle="Platform limits, MFA flags, registration, and notification preferences. Branch KYC stays with managers."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          {
            label: 'Per-transfer limit',
            value: formatCurrencyINR(Number(settings.maxTransferLimit) || 0),
            hint: 'Customer OTP transfers',
            tone: 'teal',
            icon: <Settings className="h-5 w-5" />,
          },
          {
            label: 'Manager loan ceiling',
            value: formatCurrencyINR(Number(settings.loanApprovalLimit) || 0),
            hint: 'Above this → escalate',
            tone: 'amber',
            icon: <Shield className="h-5 w-5" />,
          },
          {
            label: 'Session timeout',
            value: `${settings.sessionTimeout || 0} min`,
            hint: 'Idle logout',
            tone: 'blue',
            icon: <Clock className="h-5 w-5" />,
          },
          {
            label: 'Maintenance',
            value: settings.maintenanceMode ? 'On' : 'Off',
            hint: settings.requireMfaForAdmin ? 'Admin MFA flagged' : 'MFA flag off',
            tone: settings.maintenanceMode ? 'amber' : 'emerald',
            icon: <Wrench className="h-5 w-5" />,
          },
        ]}
      />

      {error ? (
        <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
        <ModuleCard className={`border-2 ${theme.border}`}>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">General</h2>
          <div className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-admin-on-surface-variant">
                Platform display name
              </span>
              <input
                value={settings.bankName}
                onChange={(e) => update({ bankName: e.target.value })}
                className="w-full rounded-xl border border-admin-outline-variant px-3 py-2.5 outline-none focus:border-teal-500"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-admin-on-surface-variant">
                Support email
              </span>
              <input
                value={settings.supportEmail}
                onChange={(e) => update({ supportEmail: e.target.value })}
                className="w-full rounded-xl border border-admin-outline-variant px-3 py-2.5 outline-none focus:border-teal-500"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-admin-on-surface-variant">
                Session timeout (minutes)
              </span>
              <input
                value={settings.sessionTimeout}
                onChange={(e) => update({ sessionTimeout: e.target.value })}
                className="w-full rounded-xl border border-admin-outline-variant px-3 py-2.5 outline-none focus:border-teal-500"
              />
            </label>
          </div>
        </ModuleCard>

        <ModuleCard className={`border-2 ${theme.border}`}>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Limits &amp; ceilings</h2>
          <div className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-admin-on-surface-variant">
                Max per-transfer amount
              </span>
              <input
                value={settings.maxTransferLimit}
                onChange={(e) => update({ maxTransferLimit: e.target.value })}
                className="w-full rounded-xl border border-admin-outline-variant px-3 py-2.5 outline-none focus:border-teal-500"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-admin-on-surface-variant">
                Daily transfer limit
              </span>
              <input
                value={settings.dailyTransferLimit}
                onChange={(e) => update({ dailyTransferLimit: e.target.value })}
                className="w-full rounded-xl border border-admin-outline-variant px-3 py-2.5 outline-none focus:border-teal-500"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-admin-on-surface-variant">
                High-value transfer threshold (manager approval)
              </span>
              <input
                value={settings.highValueTransferThreshold}
                onChange={(e) => update({ highValueTransferThreshold: e.target.value })}
                className="w-full rounded-xl border border-admin-outline-variant px-3 py-2.5 outline-none focus:border-teal-500"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-admin-on-surface-variant">
                Branch manager loan approval ceiling
              </span>
              <input
                value={settings.loanApprovalLimit}
                onChange={(e) => update({ loanApprovalLimit: e.target.value })}
                className="w-full rounded-xl border border-admin-outline-variant px-3 py-2.5 outline-none focus:border-teal-500"
              />
            </label>
          </div>
        </ModuleCard>

        <ModuleCard className={`border-2 ${theme.border}`}>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Security &amp; access</h2>
          <div className="space-y-3">
            {(
              [
                { key: 'requireMfaForAdmin', label: 'Require MFA for admin (flag)' },
                { key: 'allowPublicRegistration', label: 'Allow public customer registration' },
                { key: 'maintenanceMode', label: 'Maintenance mode' },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-admin-outline-variant px-4 py-3 transition hover:bg-teal-50/50"
              >
                <span className="text-sm font-medium text-admin-on-surface">{item.label}</span>
                <input
                  type="checkbox"
                  checked={settings[item.key]}
                  onChange={(e) => update({ [item.key]: e.target.checked })}
                  className="h-4 w-4 accent-teal-600"
                />
              </label>
            ))}
          </div>
        </ModuleCard>

        <ModuleCard className={`border-2 ${theme.border}`}>
          <h2 className="mb-4 text-lg font-bold text-admin-on-surface">Notifications</h2>
          <div className="space-y-3">
            {(
              [
                { key: 'notifyOnKyc', label: 'Notify on KYC events' },
                { key: 'notifyOnTransfers', label: 'Notify on transfers' },
                { key: 'notifyOnComplaints', label: 'Notify on complaints' },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-admin-outline-variant px-4 py-3 transition hover:bg-teal-50/50"
              >
                <span className="text-sm font-medium text-admin-on-surface">{item.label}</span>
                <input
                  type="checkbox"
                  checked={settings[item.key]}
                  onChange={(e) => update({ [item.key]: e.target.checked })}
                  className="h-4 w-4 accent-teal-600"
                />
              </label>
            ))}
            <div className="flex items-center gap-3 pt-2">
              <PrimaryActionButton toneClassName={`${theme.button}`} onClick={save}>
                Save configuration
              </PrimaryActionButton>
              {saved ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" /> Saved
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm text-admin-on-surface-variant">
                  <BellRing className="h-4 w-4" /> Unsaved edits
                </span>
              )}
            </div>
          </div>
        </ModuleCard>
      </div>
    </div>
  )
}
