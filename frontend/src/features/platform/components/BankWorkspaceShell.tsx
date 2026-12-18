import type { CSSProperties, ReactNode } from 'react'
import { brandCssVars, type BankBrand } from '@/features/platform/config/bankBrands'
import { classNames } from '@/utils/format'

interface BankWorkspaceShellProps {
  brand: BankBrand
  bankName: string
  branchName: string
  managerName?: string
  roleLabel: string
  children: ReactNode
  className?: string
}

/** Applies bank-specific theme tokens and a compact membership strip. */
export function BankWorkspaceShell({
  brand,
  bankName,
  branchName,
  managerName,
  roleLabel,
  children,
  className,
}: BankWorkspaceShellProps) {
  const style = brandCssVars(brand) as CSSProperties

  return (
    <div
      className={classNames('bank-workspace min-h-full', className)}
      style={style}
      data-bank-id={brand.bankId}
    >
      <div
        className="mb-4 overflow-hidden rounded-2xl border border-admin-outline-variant shadow-[0_8px_24px_rgba(25,28,27,0.04)]"
        style={{ background: `linear-gradient(120deg, ${brand.primary} 0%, ${brand.primary}ee 55%, ${brand.primarySoft} 160%)` }}
      >
        <div className="flex flex-col gap-2 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-white/75 uppercase">
              {roleLabel}
            </p>
            <p className="truncate text-lg font-bold tracking-tight">{bankName}</p>
            <p className="mt-0.5 truncate text-sm text-white/85">
              {branchName}
              {managerName ? ` · Manager: ${managerName}` : ''}
            </p>
          </div>
          <div className="shrink-0 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-sm">
            {brand.shortName}
          </div>
        </div>
      </div>
      {children}
    </div>
  )
}
