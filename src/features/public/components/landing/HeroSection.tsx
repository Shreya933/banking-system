import { Eye, EyeOff, Lock, Play, ShieldCheck, Unlock, Wifi } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PUBLIC_ROUTES } from '@/app/routeConfig'
import { HERO_CAPABILITIES, type CapabilityTag } from '@/features/public/data/landingData'

interface HeroSectionProps {
  selectedCapabilityId: string
  onSelectCapability: (cap: CapabilityTag) => void
}

const BAR_HEIGHTS = [
  { h: 'h-4', color: 'bg-light-surface-container-highest', label: 'Mon' },
  { h: 'h-7', color: 'bg-deep-teal', label: 'Tue' },
  { h: 'h-5', color: 'bg-light-surface-container-highest', label: 'Wed' },
  { h: 'h-9', color: 'bg-deep-teal', label: 'Thu' },
  { h: 'h-6', color: 'bg-light-surface-container-highest', label: 'Fri' },
  { h: 'h-8', color: 'bg-leaf-green', label: 'Sat' },
]

export function HeroSection({ selectedCapabilityId, onSelectCapability }: HeroSectionProps) {
  const [activeCard, setActiveCard] = useState<'liquidity' | 'debit'>('debit')
  const [cardFrozen, setCardFrozen] = useState(false)
  const [revealNumber, setRevealNumber] = useState(false)

  const selectedCap =
    HERO_CAPABILITIES.find((c) => c.id === selectedCapabilityId) ?? HERO_CAPABILITIES[0]

  return (
    <section
      id="hero"
      className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 pt-6 pb-16 sm:px-12 sm:pt-10 lg:grid-cols-12 lg:gap-8"
    >
      <div className="flex flex-col gap-6 lg:col-span-5">
        <div className="flex flex-col gap-4">
          <h1 className="font-headline text-[clamp(2.25rem,4vw,3.15rem)] leading-[1.12] font-bold tracking-tight text-balance text-light-primary">
            One Platform. Multiple Banks.{' '}
            <span className="text-deep-teal">A Smarter Way to Bank.</span>
          </h1>
          <p className="max-w-md text-[15px] leading-[22px] text-light-on-surface-variant">
            Centralized banking that connects banks, branches and customers with secure digital
            services — without the clutter.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            to={PUBLIC_ROUTES.register}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-electric-lime px-7 text-sm leading-none font-bold whitespace-nowrap text-light-primary transition-all duration-150 hover:bg-leaf-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-teal"
          >
            Get Started
          </Link>

          <a
            href="#features"
            className="group flex cursor-pointer items-center gap-3 rounded-full pr-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-teal"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-forest-green bg-light-surface-container-lowest transition-colors duration-150 group-hover:bg-light-secondary-container">
              <Play className="ml-0.5 h-4 w-4 fill-forest-green text-forest-green" />
            </span>
            <span className="text-sm font-semibold whitespace-nowrap text-light-primary transition-colors group-hover:text-deep-teal">
              Explore banking
            </span>
          </a>
        </div>

        <div className="mt-2 flex flex-col gap-3 border-t border-light-outline-variant pt-6">
          <div className="flex flex-wrap items-center gap-2">
            {HERO_CAPABILITIES.map((cap, index) => {
              const isSelected = cap.id === selectedCapabilityId
              const accents = [
                'border-leaf-green bg-leaf-green text-forest-green',
                'border-deep-teal bg-deep-teal text-white',
                'border-electric-lime bg-electric-lime text-forest-green',
                'border-forest-green bg-forest-green text-white',
                'border-deep-teal/40 bg-light-secondary-container text-deep-teal',
                'border-leaf-green/50 bg-leaf-green/25 text-forest-green',
              ]
              const idleAccent = accents[index % accents.length]
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => onSelectCapability(cap)}
                  aria-pressed={isSelected}
                  className={`h-8 shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-semibold whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-teal ${
                    isSelected
                      ? `${idleAccent} shadow-sm ring-2 ring-offset-1 ring-offset-light-surface ring-forest-green/30`
                      : 'border-light-outline bg-light-surface-container-lowest text-light-on-surface hover:border-leaf-green hover:bg-light-secondary-container hover:text-forest-green'
                  }`}
                >
                  {cap.label}
                </button>
              )
            })}
          </div>
          <p className="min-h-[18px] text-xs font-bold text-light-on-surface-variant">
            {selectedCap.summary}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center lg:col-span-7">
        <div className="relative flex h-[350px] w-[330px] select-none items-center justify-center sm:h-[460px] sm:w-[460px]">
          <div
            className="pointer-events-none absolute inset-0 rounded-full border border-light-outline-variant"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-10 rounded-full border border-light-outline-variant sm:inset-12"
            aria-hidden="true"
          />

          <div className="absolute top-2 left-4 z-30 flex w-44 flex-col justify-between rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-sm sm:top-4 sm:left-10 sm:w-48">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-light-on-surface-variant">
                Cash flow · 7d
              </span>
              <span className="font-mono text-[11px] font-semibold text-forest-green tabular-nums">
                +10.6%
              </span>
            </div>
            <div className="mt-2 flex items-end justify-between gap-2">
              <div className="flex flex-col">
                <span className="font-headline text-sm font-bold text-light-primary tabular-nums">
                  ₹14.1 Cr
                </span>
                <span className="text-[11px] text-light-on-surface-variant tabular-nums">
                  Network volume
                </span>
              </div>
              <div className="flex h-10 items-end gap-1" aria-label="Weekly cash flow chart">
                {BAR_HEIGHTS.map((bar, idx) => (
                  <div
                    key={idx}
                    title={bar.label}
                    className={`w-1.5 rounded-full ${bar.h} ${bar.color}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveCard('liquidity')}
            aria-label="Select business liquidity card"
            className={`absolute flex h-40 w-64 cursor-pointer flex-col justify-between rounded-lg bg-leaf-green p-5 text-left shadow-sm transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-green sm:h-44 sm:w-72 ${
              activeCard === 'liquidity'
                ? 'z-20 -translate-x-5 translate-y-7 scale-100'
                : 'z-10 translate-x-6 -translate-y-5 scale-[0.98] opacity-95 hover:opacity-100'
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <span className="text-xs font-bold tracking-wide text-forest-green uppercase">
                CBMS Liquidity
              </span>
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-light-surface-container-lowest/90">
                <Wifi className="h-3.5 w-3.5 rotate-90 text-forest-green" />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-mono text-sm font-semibold text-forest-green tabular-nums sm:text-base">
                ₹48.25 Cr
              </span>
              <div className="flex items-center justify-between text-xs font-semibold text-forest-green tabular-nums">
                <span>Across 4 banks</span>
                <span>+10.6%</span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveCard('debit')}
            aria-label="Select CBMS debit card"
            className={`absolute flex h-40 w-64 cursor-pointer flex-col justify-between rounded-lg bg-deep-teal p-5 text-left shadow-sm transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-lime sm:h-44 sm:w-72 ${
              activeCard === 'debit'
                ? 'z-20 -translate-x-5 translate-y-7 scale-100'
                : 'z-10 translate-x-6 -translate-y-5 scale-[0.98] opacity-95 hover:opacity-100'
            } ${cardFrozen ? 'opacity-80 grayscale-[35%]' : ''}`}
          >
            <div className="flex w-full items-center justify-between">
              <span className="text-xs font-bold tracking-wide text-white/95">CBMS Debit</span>
              <div
                className="flex h-6 w-8 items-center justify-center rounded-sm border border-white/25 bg-light-surface-container-lowest/30"
                aria-hidden="true"
              >
                <div className="h-3 w-4 rounded-[2px] border border-white/50" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-sm font-medium text-white tabular-nums sm:text-base">
                {revealNumber ? '4532  8810  2294  4829' : '4532  ••••  ••••  4829'}
              </span>
              <div className="flex items-center justify-between text-xs text-white/85 tabular-nums">
                <span className="font-semibold text-white">A. SHARMA</span>
                <span>{cardFrozen ? 'FROZEN' : 'EXP 12/28'}</span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCardFrozen((prev) => !prev)}
            className="absolute right-4 bottom-20 z-30 flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3.5 shadow-sm transition-colors duration-150 hover:border-light-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-teal sm:right-8 sm:bottom-24"
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                cardFrozen
                  ? 'bg-light-surface-container-high text-light-primary'
                  : 'bg-leaf-green text-forest-green'
              }`}
            >
              {cardFrozen ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
            </span>
            <span className="text-xs font-semibold whitespace-nowrap text-light-primary">
              {cardFrozen ? 'Card frozen' : 'Card active'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setRevealNumber((prev) => !prev)}
            title={revealNumber ? 'Mask card numbers' : 'Reveal card numbers'}
            aria-label={revealNumber ? 'Mask card numbers' : 'Reveal card numbers'}
            className="absolute right-10 bottom-10 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant bg-electric-lime text-forest-green transition-all duration-150 hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-teal sm:right-12 sm:bottom-12"
          >
            {revealNumber ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>

          <div className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-1.5 text-[11px] font-medium whitespace-nowrap text-light-on-surface-variant">
            <ShieldCheck className="h-3.5 w-3.5 text-deep-teal" />
            <span>Click any card to inspect · Tap lock to freeze</span>
          </div>
        </div>
      </div>
    </section>
  )
}
