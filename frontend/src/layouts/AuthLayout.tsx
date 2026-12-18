import { Building2 } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'

export function AuthLayout() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_12%_18%,rgba(182,240,34,0.22),transparent_34%),radial-gradient(circle_at_88%_12%,rgba(15,104,102,0.16),transparent_32%),radial-gradient(circle_at_70%_88%,rgba(117,208,19,0.18),transparent_36%),linear-gradient(160deg,#eef2e4_0%,#f0f0e8_42%,#e4ebe3_100%)]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(29,29,29,0.08) 1px, transparent 0)',
          backgroundSize: '22px 22px',
        }}
        aria-hidden="true"
      />

      <div className="relative flex min-h-screen items-safe-center justify-center px-4 py-8 sm:px-6">
        <div className="flex w-full max-w-5xl flex-col items-center">
          <Link
            to="/"
            className="mb-5 inline-flex shrink-0 items-center gap-2.5 rounded-full border border-light-outline-variant/70 bg-white/85 px-3.5 py-2 shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-light-primary text-electric-lime">
              <Building2 className="h-4 w-4" />
            </span>
            <span className="pr-1 text-lg font-bold tracking-tight text-light-primary">CBMS</span>
          </Link>

          <div className="flex w-full min-h-0 justify-center">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
