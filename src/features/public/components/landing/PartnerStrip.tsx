const partners = [
  { code: 'HTB', name: 'Horizon Trust', tone: 'bg-leaf-green text-forest-green' },
  { code: 'SNB', name: 'Summit National', tone: 'bg-deep-teal text-white' },
  { code: 'ACB', name: 'Aether Coop', tone: 'bg-electric-lime text-forest-green' },
  { code: 'PCB', name: 'Pearl Coastal', tone: 'bg-light-secondary-container text-deep-teal' },
  { code: 'CBMS', name: 'Network Core', tone: 'bg-forest-green text-white' },
]

export function PartnerStrip() {
  return (
    <section
      aria-label="Partner network"
      className="mx-auto flex w-full max-w-7xl flex-col items-center gap-6 px-6 py-8 sm:px-12"
    >
      <p className="text-center text-xs font-bold tracking-wide text-light-on-surface-variant">
        Trusted partner network across participating banks and branches
      </p>

      <div className="grid w-full max-w-4xl grid-cols-2 items-center justify-items-center gap-6 sm:grid-cols-5 sm:gap-8">
        {partners.map((partner) => (
          <div
            key={partner.code}
            className="flex items-center gap-2.5 font-headline text-base font-bold tracking-tight text-light-primary transition hover:-translate-y-0.5"
            title={partner.name}
          >
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-[11px] font-bold shadow-sm ${partner.tone}`}
            >
              {partner.code.slice(0, 1)}
            </span>
            <span>{partner.code}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
