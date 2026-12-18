import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FileWarning, HandCoins, ShieldAlert } from 'lucide-react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { fetchDashboard, type ApiCustomerDashboard } from '@/services/bankingApi'
import { formatCurrencyINR } from '@/utils/format'

function Banner({
  icon,
  title,
  detail,
  href,
  tone,
}: {
  icon: ReactNode
  title: string
  detail: string
  href: string
  tone: 'amber' | 'teal' | 'rose' | 'blue'
}) {
  const tones = {
    amber: 'border-amber-200 bg-amber-50 text-amber-950',
    teal: 'border-teal-200 bg-teal-50 text-teal-950',
    rose: 'border-rose-200 bg-rose-50 text-rose-950',
    blue: 'border-sky-200 bg-sky-50 text-sky-950',
  }
  return (
    <Link
      to={href}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm transition hover:brightness-[0.98] ${tones[tone]}`}
    >
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span className="min-w-0">
        <span className="block font-semibold">{title}</span>
        <span className="mt-0.5 block text-[13px] opacity-90">{detail}</span>
      </span>
    </Link>
  )
}

/** Clear pending-state callouts for KYC, loans, and held transfers (live Mongo). */
export function CustomerStatusBanners() {
  const { user } = useAuth()
  const [dash, setDash] = useState<ApiCustomerDashboard | null>(null)

  useEffect(() => {
    if (!user) return
    void fetchDashboard()
      .then((data) => {
        if (data.role === 'customer') setDash(data)
      })
      .catch(() => setDash(null))
  }, [user?.id])

  if (!user || !dash) return null

  const banners: ReactNode[] = []
  const kyc = dash.kycStatus

  if (kyc === 'Pending' || kyc === 'Under Review') {
    banners.push(
      <Banner
        key="kyc-pending"
        tone="amber"
        href="/customer/profile"
        icon={<ShieldAlert className="h-4 w-4" />}
        title="Pending KYC"
        detail={`Your KYC is ${kyc.toLowerCase()}. Branch review is required before full account access.`}
      />,
    )
  } else if (kyc === 'Resubmission Required') {
    banners.push(
      <Banner
        key="kyc-resubmit"
        tone="rose"
        href="/customer/profile"
        icon={<ShieldAlert className="h-4 w-4" />}
        title="KYC resubmission required"
        detail="Your branch asked for updated documents. Open Profile for status, then visit the branch if needed."
      />,
    )
  } else if (kyc === 'Rejected') {
    banners.push(
      <Banner
        key="kyc-rejected"
        tone="rose"
        href="/customer/profile"
        icon={<ShieldAlert className="h-4 w-4" />}
        title="KYC rejected"
        detail="Contact your branch manager to understand next steps for re-verification."
      />,
    )
  }

  dash.pendingLoans.forEach((loan) => {
    const underReview =
      loan.status === 'Escalated'
        ? 'escalated to platform admin'
        : loan.status === 'Submitted'
          ? 'under review at your branch'
          : loan.status.toLowerCase()
    banners.push(
      <Banner
        key={`loan-${loan.id}`}
        tone="teal"
        href="/customer/loans"
        icon={<HandCoins className="h-4 w-4" />}
        title="Loan under review"
        detail={`${loan.category} · ${formatCurrencyINR(loan.amount)} is ${underReview}.`}
      />,
    )
  })

  dash.pendingTransfers.forEach((ft) => {
    banners.push(
      <Banner
        key={`ft-${ft.id}`}
        tone="amber"
        href="/customer/transfers"
        icon={<FileWarning className="h-4 w-4" />}
        title="Transfer awaiting approval"
        detail={`${formatCurrencyINR(ft.amount)} is ${ft.status.toLowerCase()}.`}
      />,
    )
  })

  if (banners.length === 0) return null

  return (
    <section aria-label="Pending statuses" className="flex flex-col gap-2">
      {banners}
    </section>
  )
}
