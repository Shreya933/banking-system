import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  CreditCard,
  Network,
  Shield,
  Smartphone,
} from 'lucide-react'
import { useState } from 'react'
import { TX_DEMOS, type FeatureFilter } from '@/features/public/data/landingData'

interface FeaturesSectionProps {
  activeFilter: FeatureFilter
  onChangeFilter: (filter: FeatureFilter) => void
  highlightedFeatureId: string | null
  onSelectFeature: (id: string) => void
}

export function FeaturesSection({
  activeFilter,
  onChangeFilter,
  highlightedFeatureId,
  onSelectFeature,
}: FeaturesSectionProps) {
  const [txIndex, setTxIndex] = useState(0)
  const currentTx = TX_DEMOS[txIndex]

  const filterOptions: { id: FeatureFilter; label: string }[] = [
    { id: 'all', label: 'All features' },
    { id: 'banking', label: 'Banking' },
    { id: 'payments', label: 'Payments' },
    { id: 'business', label: 'Business' },
  ]

  const isMatch = (cardCategory: FeatureFilter) =>
    activeFilter === 'all' || activeFilter === cardCategory

  return (
    <section
      id="features"
      className="mx-auto flex w-full max-w-7xl scroll-mt-24 flex-col gap-10 px-6 py-16 sm:px-12"
    >
      <div className="flex flex-wrap items-center gap-4">
        <div
          className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface-container-low p-1"
          role="tablist"
          aria-label="Filter platform features"
        >
          {filterOptions.map((opt) => {
            const active = activeFilter === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeFilter(opt.id)}
                className={`h-8 shrink-0 cursor-pointer rounded-full px-4 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-teal ${
                  active
                    ? 'bg-forest-green text-white shadow-sm'
                    : 'text-light-on-surface-variant hover:bg-light-secondary-container hover:text-forest-green'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      <h2 className="max-w-4xl font-headline text-2xl font-semibold tracking-tight text-balance text-light-primary sm:text-[36px] sm:leading-[44px]">
        Banking services that scale with you — from customer onboarding to{' '}
        <span className="text-deep-teal">
          branch-level control and digital payments across participating banks.
        </span>
      </h2>

      <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div
          onClick={() => onSelectFeature('tap-pay')}
          className={`flex h-full min-h-[300px] cursor-pointer flex-col justify-between rounded-xl bg-electric-lime p-5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
            highlightedFeatureId === 'tap-pay'
              ? 'ring-2 ring-forest-green ring-offset-2 ring-offset-light-surface'
              : ''
          } ${isMatch('payments') ? 'opacity-100' : 'opacity-45'}`}
        >
          <div className="flex w-full items-center justify-between text-xs font-semibold text-forest-green">
            <span>Tap to cycle settlement</span>
            <Smartphone className="h-4 w-4" />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setTxIndex((prev) => (prev + 1) % TX_DEMOS.length)
            }}
            className="mx-auto flex w-full max-w-[210px] cursor-pointer flex-col gap-3 rounded-lg border border-forest-green/20 bg-leaf-green p-4 text-left transition-all hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-green"
            aria-label="Cycle live settlement receipt"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-forest-green">{currentTx.branch}</span>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-forest-green" />
            </div>
            <div>
              <p className="truncate text-xs font-semibold text-light-primary">
                {currentTx.merchant}
              </p>
              <p className="mt-0.5 font-headline text-xl font-bold text-light-primary tabular-nums">
                {currentTx.amount}
              </p>
            </div>
            <div className="flex flex-col gap-0.5 border-t border-forest-green/20 pt-2 text-[11px] font-semibold text-forest-green tabular-nums">
              <span>Channel: {currentTx.channel}</span>
              <span>{currentTx.status}</span>
            </div>
          </button>

          <span className="flex items-center justify-center gap-1 text-xs font-semibold text-forest-green">
            <span>Card •••• {currentTx.cardLast4}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <div
          onClick={() => onSelectFeature('accounts')}
          className={`flex h-full min-h-[300px] cursor-pointer flex-col justify-between rounded-xl bg-leaf-green p-5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
            highlightedFeatureId === 'accounts'
              ? 'ring-2 ring-forest-green ring-offset-2 ring-offset-light-surface'
              : ''
          } ${isMatch('banking') ? 'opacity-100' : 'opacity-45'}`}
        >
          <h3 className="min-h-[48px] font-headline text-lg leading-snug font-bold text-light-primary">
            Everyday multi-bank accounts
          </h3>

          <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-forest-green/15">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-forest-green/30 bg-white/80">
              <Network className="h-8 w-8 text-forest-green" />
            </div>
            <span className="absolute -top-1 left-1/2 -translate-x-1/2 rounded-sm bg-light-primary px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
              HTB
            </span>
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-sm bg-deep-teal px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
              SNB
            </span>
            <span className="absolute top-1/2 -left-2 -translate-y-1/2 rounded-sm bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-light-primary">
              ACB
            </span>
            <span className="absolute top-1/2 -right-2 -translate-y-1/2 rounded-sm bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-light-primary">
              PCB
            </span>
          </div>

          <p className="min-h-[66px] text-sm leading-relaxed text-light-primary/90">
            Savings, current accounts and digital statements linked to participating banks.
          </p>
        </div>

        <div
          onClick={() => onSelectFeature('payments')}
          className={`flex h-full min-h-[300px] cursor-pointer flex-col justify-between rounded-xl bg-deep-teal p-5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
            highlightedFeatureId === 'payments'
              ? 'ring-2 ring-electric-lime ring-offset-2 ring-offset-light-surface'
              : ''
          } ${isMatch('payments') ? 'opacity-100' : 'opacity-45'}`}
        >
          <h3 className="min-h-[48px] font-headline text-lg leading-snug font-bold text-white">
            Digital payments rails
          </h3>

          <div className="mx-auto flex h-28 w-28 flex-col items-center justify-center rounded-full border-8 border-leaf-green bg-white/15">
            <CreditCard className="mb-0.5 h-4 w-4 text-electric-lime" />
            <span className="font-headline text-xl font-bold text-white tabular-nums">UPI</span>
            <span className="text-[10px] font-semibold text-electric-lime">IMPS · NEFT</span>
          </div>

          <p className="min-h-[66px] text-sm leading-relaxed text-white/85">
            Move funds securely with real-time settlement visibility across the CBMS network.
          </p>
        </div>

        <div
          onClick={() => onSelectFeature('controls')}
          className={`flex h-full min-h-[300px] cursor-pointer flex-col justify-between rounded-xl bg-light-secondary-container p-5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
            highlightedFeatureId === 'controls'
              ? 'ring-2 ring-deep-teal ring-offset-2 ring-offset-light-surface'
              : ''
          } ${isMatch('business') ? 'opacity-100' : 'opacity-45'}`}
        >
          <h3 className="min-h-[48px] font-headline text-lg leading-snug font-bold text-light-primary">
            Business & branch controls
          </h3>

          <div className="mx-auto flex h-28 w-28 flex-col justify-between rounded-lg border border-deep-teal/20 bg-white p-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-leaf-green/30">
                <Shield className="h-3.5 w-3.5 text-forest-green" />
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-deep-teal/15">
                <Briefcase className="h-3.5 w-3.5 text-deep-teal" />
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-forest-green/15">
                <div className="h-full w-3/5 rounded-full bg-deep-teal" />
              </div>
              <span className="font-mono text-[11px] font-semibold text-light-primary tabular-nums">
                25 active branches
              </span>
            </div>
          </div>

          <p className="min-h-[66px] text-sm leading-relaxed text-light-primary/90">
            Role-based portals for admins, managers and customers with clear operational visibility.
          </p>
        </div>
      </div>
    </section>
  )
}
