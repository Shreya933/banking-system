import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ACCESS_TIERS } from '@/features/public/data/landingData'
import { classNames } from '@/utils/format'

const tierStyles = {
  customer: {
    card: 'border-leaf-green/50 bg-leaf-green/15 text-light-primary',
    badge: 'bg-leaf-green text-forest-green',
    badgeLabel: 'Everyday',
    tagline: 'text-forest-green/80',
    check: 'text-forest-green',
    divider: 'border-forest-green/20',
    button:
      'border border-leaf-green bg-leaf-green text-forest-green hover:bg-electric-lime hover:border-electric-lime',
  },
  manager: {
    card: 'border-deep-teal bg-deep-teal text-white',
    badge: 'bg-electric-lime text-light-primary',
    badgeLabel: 'Most used',
    tagline: 'text-white/80',
    check: 'text-electric-lime',
    divider: 'border-white/15',
    button: 'border border-electric-lime bg-electric-lime text-light-primary hover:brightness-95',
  },
  admin: {
    card: 'border-forest-green/40 bg-forest-green text-white',
    badge: 'bg-leaf-green text-forest-green',
    badgeLabel: 'Platform',
    tagline: 'text-white/80',
    check: 'text-electric-lime',
    divider: 'border-white/15',
    button: 'border border-electric-lime bg-electric-lime text-light-primary hover:bg-leaf-green hover:border-leaf-green',
  },
} as const

export function AccessSection() {
  return (
    <section
      id="get-started"
      className="mx-auto flex w-full max-w-7xl scroll-mt-24 flex-col gap-10 px-6 py-16 sm:px-12"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span className="inline-flex h-8 items-center rounded-full bg-forest-green px-4 text-xs leading-none font-semibold text-white">
          Get started
        </span>
        <p className="text-sm font-medium text-light-on-surface-variant">
          Open in minutes · Role-based access
        </p>
      </div>

      <div className="flex max-w-2xl flex-col gap-3">
        <h2 className="font-headline text-2xl font-semibold tracking-tight text-balance text-light-primary sm:text-4xl">
          Choose how you want to access CBMS.
        </h2>
        <p className="text-[15px] leading-relaxed text-light-on-surface-variant">
          Create a customer account or sign in to manage transfers, cards and branch services on the
          Centralized Banking Management System.
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
        {ACCESS_TIERS.map((tier) => {
          const style = tierStyles[tier.id]

          return (
            <div
              key={tier.id}
              className={classNames(
                'flex h-full flex-col justify-between gap-6 rounded-xl border p-7 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md',
                style.card,
              )}
            >
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-headline text-xl font-bold">{tier.name}</h3>
                  <span
                    className={classNames(
                      'inline-flex h-6 items-center rounded-full px-2.5 text-[11px] leading-none font-semibold',
                      style.badge,
                    )}
                  >
                    {style.badgeLabel}
                  </span>
                </div>

                <p className={classNames('text-sm leading-relaxed', style.tagline)}>
                  {tier.tagline}
                </p>

                <ul className={classNames('flex flex-col gap-3 border-t pt-4', style.divider)}>
                  {tier.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm">
                      <Check className={classNames('mt-0.5 h-4 w-4 shrink-0', style.check)} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={tier.href}
                className={classNames(
                  'inline-flex h-11 w-full items-center justify-center rounded-full px-6 text-sm leading-none font-bold whitespace-nowrap transition-all duration-150',
                  style.button,
                )}
              >
                {tier.ctaLabel}
              </Link>
            </div>
          )
        })}
      </div>
    </section>
  )
}
