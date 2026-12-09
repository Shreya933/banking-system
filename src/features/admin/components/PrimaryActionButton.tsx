import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { classNames } from '@/utils/format'

interface PrimaryActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  toneClassName?: string
}

export function PrimaryActionButton({
  children,
  className = '',
  toneClassName = 'bg-[#1677F2] hover:bg-[#0F66D9] shadow-[0_10px_24px_rgba(22,119,242,0.28)]',
  ...props
}: PrimaryActionButtonProps) {
  return (
    <button
      type="button"
      className={classNames(
        'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60',
        toneClassName,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
