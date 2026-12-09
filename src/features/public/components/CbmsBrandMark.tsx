import { classNames } from '@/utils/format'

interface CbmsBrandMarkProps {
  size?: 'sm' | 'md'
  variant?: 'light' | 'dark'
  className?: string
}

/**
 * Minimal geometric ledger & analytics emblem representing CBMS multi-bank orchestration.
 */
export function CbmsBrandMark({
  size = 'md',
  variant = 'light',
  className,
}: CbmsBrandMarkProps) {
  const dimensions = size === 'sm' ? 'h-7 w-7 rounded-lg' : 'h-9 w-9 rounded-xl'
  const palette =
    variant === 'dark'
      ? 'border-white/15 bg-white/10 text-white'
      : 'border-[#DED8CA] bg-white text-[#16181D] shadow-[0_2px_8px_rgba(20,20,19,0.06)]'

  return (
    <span
      className={classNames(
        'inline-flex shrink-0 items-center justify-center border transition-colors',
        dimensions,
        palette,
        className,
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]'}
      >
        <rect
          x="3.5"
          y="4.5"
          width="17"
          height="15"
          rx="3.5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M8 14.5v-3M12 14.5v-5M16 14.5v-2"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="17.5" cy="6.5" r="2" fill="#D97706" />
      </svg>
    </span>
  )
}
