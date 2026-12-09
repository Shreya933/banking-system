import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { PUBLIC_ROUTES } from '@/app/routeConfig'
import { classNames } from '@/utils/format'

const CURRENT_YEAR = new Date().getFullYear()

const navLinks = [
  { label: 'Accounts', href: '/#hero' },
  { label: 'Features', href: '/#features' },
  { label: 'Wallet', href: '/#wallet' },
  { label: 'How it works', href: '/#steps' },
  { label: 'Get Started', href: '/#get-started' },
]

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (!location.hash) return
    const targetId = location.hash.slice(1)
    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
    return () => window.clearTimeout(timer)
  }, [location.pathname, location.hash])

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  const handleAnchorLink = (to: string) => {
    setMobileOpen(false)
    if (to.startsWith('/#')) {
      const id = to.slice(2)
      if (location.pathname === PUBLIC_ROUTES.home) {
        const el = document.getElementById(id)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          return
        }
      }
      navigate(to)
      return
    }
    navigate(to)
  }

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface">
      <header className="sticky top-0 z-40 border-b border-light-outline-variant/40 bg-light-surface/90 backdrop-blur-md">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-5 sm:px-12">
          <Link
            to={PUBLIC_ROUTES.home}
            onClick={() => setMobileOpen(false)}
            className="flex shrink-0 items-center gap-2.5 rounded-sm text-xl font-bold tracking-tight whitespace-nowrap text-light-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-teal"
          >
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="6" fill="#75D013" />
              <path
                d="M8 9.5C8 8.67157 8.67157 8 9.5 8H12.5V17.5H20V20.5H9.5C8.67157 20.5 8 19.8284 8 19V9.5Z"
                fill="#004F0D"
              />
              <circle cx="18.5" cy="11.5" r="2.5" fill="#B6F022" />
            </svg>
            <span>CBMS</span>
          </Link>

          <nav
            className="hidden items-center gap-8 text-[15px] font-medium text-light-on-surface-variant md:flex"
            aria-label="Primary"
          >
            {navLinks.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => handleAnchorLink(link.href)}
                className="shrink-0 cursor-pointer whitespace-nowrap underline-offset-4 transition-colors duration-150 hover:text-light-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-teal"
              >
                {link.label}
              </button>
            ))}
            <NavLink
              to={PUBLIC_ROUTES.about}
              className={({ isActive }) =>
                classNames(
                  'shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-light-primary hover:underline underline-offset-4',
                  isActive && 'font-semibold text-light-primary',
                )
              }
            >
              About
            </NavLink>
          </nav>

          <div className="hidden shrink-0 items-center gap-3 md:flex">
            <Link
              to={PUBLIC_ROUTES.login}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-full border border-deep-teal/30 bg-light-secondary-container px-5 text-[14px] leading-none font-semibold whitespace-nowrap text-deep-teal transition-colors duration-150 hover:border-deep-teal hover:bg-deep-teal hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-teal"
            >
              Login
            </Link>
            <Link
              to={PUBLIC_ROUTES.register}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-full border border-electric-lime bg-electric-lime px-5 text-[14px] leading-none font-semibold whitespace-nowrap text-light-primary transition-colors duration-150 hover:bg-leaf-green hover:border-leaf-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-teal"
            >
              Get Started
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {mobileOpen ? (
            <div className="absolute top-full right-6 left-6 z-50 mt-2 flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-md md:hidden">
              <nav className="flex flex-col gap-3" aria-label="Mobile Primary">
                {navLinks.map((link) => (
                  <button
                    key={link.href}
                    type="button"
                    onClick={() => handleAnchorLink(link.href)}
                    className="py-1.5 text-left text-base font-medium text-light-primary"
                  >
                    {link.label}
                  </button>
                ))}
                <Link
                  to={PUBLIC_ROUTES.about}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-base font-medium text-light-primary"
                >
                  About
                </Link>
                <Link
                  to={PUBLIC_ROUTES.contact}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-base font-medium text-light-primary"
                >
                  Contact
                </Link>
              </nav>
              <div className="flex items-center gap-3 border-t border-light-outline-variant pt-4">
                <Link
                  to={PUBLIC_ROUTES.login}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-deep-teal/30 bg-light-secondary-container text-sm leading-none font-semibold text-deep-teal"
                >
                  Login
                </Link>
                <Link
                  to={PUBLIC_ROUTES.register}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-electric-lime text-sm leading-none font-bold text-light-primary"
                >
                  Get Started
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="w-full border-t border-light-outline-variant bg-light-surface-container-low">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-12 sm:px-12">
          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
            <div className="flex flex-col gap-3 md:col-span-5">
              <Link
                to={PUBLIC_ROUTES.home}
                className="flex w-fit items-center gap-2.5 text-lg font-bold tracking-tight text-light-primary"
              >
                <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                  <rect width="28" height="28" rx="6" fill="#75D013" />
                  <path
                    d="M8 9.5C8 8.67157 8.67157 8 9.5 8H12.5V17.5H20V20.5H9.5C8.67157 20.5 8 19.8284 8 19V9.5Z"
                    fill="#004F0D"
                  />
                  <circle cx="18.5" cy="11.5" r="2.5" fill="#B6F022" />
                </svg>
                <span>CBMS</span>
              </Link>
              <p className="max-w-sm text-sm leading-relaxed text-light-on-surface-variant">
                A centralized multi-bank management platform for participating banks, branch teams
                and customers.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 text-sm sm:grid-cols-3 md:col-span-7">
              <div className="flex flex-col gap-2.5">
                <span className="font-headline font-bold text-light-primary">Platform</span>
                <button
                  type="button"
                  onClick={() => handleAnchorLink('/#features')}
                  className="text-left text-light-on-surface-variant hover:text-light-primary"
                >
                  Banking services
                </button>
                <button
                  type="button"
                  onClick={() => handleAnchorLink('/#wallet')}
                  className="text-left text-light-on-surface-variant hover:text-light-primary"
                >
                  Account wallet
                </button>
                <Link
                  to={PUBLIC_ROUTES.services}
                  className="text-light-on-surface-variant hover:text-light-primary"
                >
                  Services
                </Link>
              </div>

              <div className="flex flex-col gap-2.5">
                <span className="font-headline font-bold text-light-primary">Company</span>
                <Link
                  to={PUBLIC_ROUTES.about}
                  className="text-light-on-surface-variant hover:text-light-primary"
                >
                  About
                </Link>
                <Link
                  to={PUBLIC_ROUTES.contact}
                  className="text-light-on-surface-variant hover:text-light-primary"
                >
                  Contact
                </Link>
                <a
                  href="mailto:support@cbms.demo"
                  className="text-light-on-surface-variant hover:text-light-primary"
                >
                  support@cbms.demo
                </a>
              </div>

              <div className="flex flex-col gap-2.5">
                <span className="font-headline font-bold text-light-primary">Security</span>
                <span className="text-light-on-surface-variant">Role-based access</span>
                <span className="text-light-on-surface-variant">256-bit encrypted sessions</span>
                <span className="text-light-on-surface-variant">Branch-level controls</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-light-outline-variant pt-6 text-xs text-light-on-surface-variant">
            <span>
              © {CURRENT_YEAR} Centralized Banking Management System (CBMS). Frontend demo only.
            </span>
            <div className="flex items-center gap-2">
              <Link
                to={PUBLIC_ROUTES.login}
                className="inline-flex h-8 items-center justify-center rounded-full border border-deep-teal/30 bg-light-secondary-container px-3 text-xs leading-none font-semibold text-deep-teal"
              >
                Login
              </Link>
              <Link
                to={PUBLIC_ROUTES.register}
                className="inline-flex h-8 items-center justify-center rounded-full bg-electric-lime px-3 text-xs leading-none font-semibold text-light-primary"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
