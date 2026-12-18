import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { classNames } from '@/utils/format'

interface PrimaryActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  toneClassName?: string
}

export function PrimaryActionButton({
  children,
  className = '',
  toneClassName = 'bg-electric-lime text-admin-on-accent hover:bg-leaf-green shadow-[0_10px_24px_rgba(182,240,34,0.35)]',
  ...props
}: PrimaryActionButtonProps) {
  return (
    <button
      type="button"
      className={classNames(
        'inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60',
        toneClassName,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
