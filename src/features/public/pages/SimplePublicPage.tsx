interface SimplePublicPageProps {
  title: string
  subtitle: string
  points: string[]
}

const cardTones = [
  'border-leaf-green/40 bg-leaf-green/15 text-forest-green',
  'border-deep-teal/30 bg-deep-teal/10 text-deep-teal',
  'border-electric-lime/50 bg-electric-lime/20 text-forest-green',
  'border-forest-green/25 bg-light-secondary-container text-light-primary',
]

export function SimplePublicPage({ title, subtitle, points }: SimplePublicPageProps) {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="font-headline text-4xl font-bold text-light-primary">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-light-on-surface-variant">{subtitle}</p>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {points.map((point, index) => (
          <div
            key={point}
            className={`rounded-2xl border p-5 text-sm leading-relaxed shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${cardTones[index % cardTones.length]}`}
          >
            {point}
          </div>
        ))}
      </div>
    </section>
  )
}
