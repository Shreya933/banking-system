import { useEffect, useState } from 'react'
import { BellRing, CheckCircle2, Clock, Settings, Wrench } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { ModuleStatCards } from '@/features/admin/components/ModuleStatCards'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { MODULE_THEMES } from '@/features/admin/config/moduleThemes'

const theme = MODULE_THEMES.settings

export function SettingsConfigurationPage() {
  const [settings, setSettings] = useState({
    bankName: 'Centralized Banking Management System',
    supportEmail: 'support@cbms.demo',
    sessionTimeout: '30',
    maintenanceMode: false,
    emailAlerts: true,
    smsAlerts: true,
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!saved) return
    const timer = window.setTimeout(() => setSaved(false), 3000)
    return () => window.clearTimeout(timer)
  }, [saved])

  const update = (patch: Partial<typeof settings>) => {
    setSettings((s) => ({ ...s, ...patch }))
    setSaved(false)
  }

  const alertChannels = Number(settings.emailAlerts) + Number(settings.smsAlerts)

  return (
    <div>
      <PageHeader
        title="Settings & Configuration"
        subtitle="General preferences, notifications and system configuration."
        icon={theme.icon}
        accentClassName={theme.bar}
        chipClassName={theme.chip}
      />

      <ModuleStatCards
        stats={[
          {
            label: 'Maintenance',
            value: settings.maintenanceMode ? 'On' : 'Off',
            hint: settings.maintenanceMode ? 'Users see downtime notice' : 'Platform live',
            tone: settings.maintenanceMode ? 'amber' : 'emerald',
            icon: <Wrench className="h-5 w-5" />,
          },
          { label: 'Session Timeout', value: `${settings.sessionTimeout || 0} min`, hint: 'Idle logout', tone: 'teal', icon: <Clock className="h-5 w-5" /> },
          { label: 'Alert Channels', value: `${alertChannels} / 2`, hint: 'Email + SMS', tone: 'blue', icon: <BellRing className="h-5 w-5" /> },
          { label: 'Config Status', value: saved ? 'Saved' : 'Unsaved edits', hint: 'Current session', tone: saved ? 'emerald' : 'slate', icon: <Settings className="h-5 w-5" /> },
        ]}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ModuleCard className={`border-2 ${theme.border}`}>
          <h2 className="mb-4 text-lg font-bold text-[#142544]">General Settings</h2>
          <div className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-[#475569]">Bank Display Name</span>
              <input
                value={settings.bankName}
                onChange={(e) => update({ bankName: e.target.value })}
                className="w-full rounded-xl border border-[#E8EEF7] px-3 py-2.5 outline-none focus:border-teal-500"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-[#475569]">Support Email</span>
              <input
                value={settings.supportEmail}
                onChange={(e) => update({ supportEmail: e.target.value })}
                className="w-full rounded-xl border border-[#E8EEF7] px-3 py-2.5 outline-none focus:border-teal-500"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-[#475569]">Session Timeout (minutes)</span>
              <input
                value={settings.sessionTimeout}
                onChange={(e) => update({ sessionTimeout: e.target.value })}
                className="w-full rounded-xl border border-[#E8EEF7] px-3 py-2.5 outline-none focus:border-teal-500"
              />
            </label>
          </div>
        </ModuleCard>

        <ModuleCard className={`border-2 ${theme.border}`}>
          <h2 className="mb-4 text-lg font-bold text-[#142544]">System Preferences</h2>
          <div className="space-y-4">
            {(
              [
                { key: 'maintenanceMode', label: 'Maintenance Mode' },
                { key: 'emailAlerts', label: 'Email Notifications' },
                { key: 'smsAlerts', label: 'SMS Notifications' },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E8EEF7] px-4 py-3 transition hover:bg-teal-50/50"
              >
                <span className="text-sm font-medium text-[#142544]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={settings[item.key]}
                  onChange={(e) => update({ [item.key]: e.target.checked })}
                  className="h-4 w-4 accent-teal-600"
                />
              </label>
            ))}
            <div className="flex items-center gap-3">
              <PrimaryActionButton toneClassName={`${theme.button} shadow-lg`} onClick={() => setSaved(true)}>
                Save Configuration
              </PrimaryActionButton>
              {saved ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" /> Saved
                </span>
              ) : null}
            </div>
          </div>
        </ModuleCard>
      </div>
    </div>
  )
}
