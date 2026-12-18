import { useState } from 'react'
import { Ban, Globe, KeyRound, Plus, Unlock } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ModuleCard } from '@/components/common/ModuleCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PrimaryActionButton } from '@/features/admin/components/PrimaryActionButton'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import { requestCard, updateCardControls } from '@/services/platformApi'
import { formatCurrencyINR } from '@/utils/format'

export function CustomerCardsPage() {
  const { user } = useAuth()
  const { data } = usePlatform()
  const items = data.cards
  const [notice, setNotice] = useState<string | null>(null)
  const [pinDraft, setPinDraft] = useState<Record<string, string>>({})

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Cards"
        subtitle="Block/unblock, daily limits, international toggle, and PIN set — PAN/CVV never shown."
        actions={
          <PrimaryActionButton
            onClick={() => {
              if (!user) return
              const result = requestCard(user, { type: 'Debit', network: 'RuPay' })
              setNotice(result.message)
            }}
          >
            <Plus className="h-4 w-4" />
            Apply for Card
          </PrimaryActionButton>
        }
      />
      {notice ? (
        <div className="rounded-xl border border-admin-outline-variant bg-admin-surface-low px-4 py-2.5 text-sm">
          {notice}
        </div>
      ) : null}
      <div className="grid items-stretch gap-4 md:grid-cols-2">
        {items.length === 0 ? (
          <ModuleCard>
            <p className="text-sm text-admin-on-surface-variant">No cards yet. Apply to get started.</p>
          </ModuleCard>
        ) : null}
        {items.map((card) => {
          const daily = card.dailyLimit ?? card.limit ?? 50000
          const maxLimit = card.limit ?? 200000
          return (
            <ModuleCard key={card.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-admin-on-surface-variant">
                    {card.type} Card · {card.network}
                  </p>
                  <p className="mt-2 text-xl font-bold tracking-widest text-admin-on-surface">
                    •••• •••• •••• {card.last4}
                  </p>
                  <p className="mt-2 text-sm text-admin-on-surface-variant">Expiry {card.expiry}</p>
                  {card.limit ? (
                    <p className="mt-1 text-sm text-admin-on-surface">
                      Card limit {formatCurrencyINR(card.limit)}
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs text-admin-on-surface-variant">
                    PIN {card.pinSet ? 'set' : 'not set'} · International{' '}
                    {card.internationalEnabled ? 'ON' : 'OFF'}
                  </p>
                </div>
              <StatusBadge
                label={
                  card.status === 'Pending Approval' || card.status === 'Pending'
                    ? 'Pending approval'
                    : card.status
                }
                tone={
                  card.status === 'Active'
                    ? 'success'
                    : card.status === 'Pending Approval' || card.status === 'Pending'
                      ? 'warning'
                      : 'danger'
                }
              />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-xl border border-admin-outline-variant px-3 py-2 text-sm font-semibold hover:bg-admin-surface-low"
                  onClick={() => {
                    if (!user) return
                    const next = card.status === 'Blocked' ? 'Active' : 'Blocked'
                    setNotice(updateCardControls(user, card.id, { status: next }).message)
                  }}
                >
                  {card.status === 'Blocked' ? (
                    <>
                      <Unlock className="h-4 w-4" /> Unblock
                    </>
                  ) : (
                    <>
                      <Ban className="h-4 w-4" /> Block
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-xl border border-admin-outline-variant px-3 py-2 text-sm font-semibold hover:bg-admin-surface-low"
                  onClick={() => {
                    if (!user) return
                    setNotice(
                      updateCardControls(user, card.id, {
                        internationalEnabled: !card.internationalEnabled,
                      }).message,
                    )
                  }}
                >
                  <Globe className="h-4 w-4" />
                  {card.internationalEnabled ? 'Disable intl' : 'Enable intl'}
                </button>
              </div>

              <label className="mt-4 block text-sm text-admin-on-surface-variant">
                Daily spending limit: {formatCurrencyINR(daily)}
                <input
                  type="range"
                  min={1000}
                  max={maxLimit}
                  step={1000}
                  value={daily}
                  disabled={card.status === 'Blocked' || card.status === 'Pending Approval'}
                  onChange={(event) => {
                    if (!user) return
                    setNotice(
                      updateCardControls(user, card.id, {
                        dailyLimit: Number(event.target.value),
                      }).message,
                    )
                  }}
                  className="mt-2 w-full accent-deep-teal"
                />
              </label>

              <div className="mt-4 flex flex-wrap items-end gap-2">
                <label className="block flex-1 text-sm text-admin-on-surface-variant">
                  Set / reset PIN (demo — not stored in clear text)
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinDraft[card.id] ?? ''}
                    onChange={(e) =>
                      setPinDraft((prev) => ({
                        ...prev,
                        [card.id]: e.target.value.replace(/\D/g, '').slice(0, 4),
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-admin-outline-variant bg-admin-surface-lowest px-3 py-2 tracking-[0.3em]"
                    placeholder="••••"
                  />
                </label>
                <PrimaryActionButton
                  onClick={() => {
                    if (!user) return
                    const pin = pinDraft[card.id] ?? ''
                    if (pin.length !== 4) {
                      setNotice('Enter a 4-digit PIN.')
                      return
                    }
                    setNotice(updateCardControls(user, card.id, { pinSet: true }).message)
                    setPinDraft((prev) => ({ ...prev, [card.id]: '' }))
                  }}
                >
                  <KeyRound className="h-4 w-4" />
                  Save PIN
                </PrimaryActionButton>
              </div>
            </ModuleCard>
          )
        })}
      </div>
    </div>
  )
}
