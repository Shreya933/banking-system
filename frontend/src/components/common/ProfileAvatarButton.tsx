import { useEffect, useId, useRef, useState } from 'react'
import { Camera, ImagePlus, Trash2 } from 'lucide-react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { classNames } from '@/utils/format'

interface ProfileAvatarButtonProps {
  size?: 'sm' | 'md' | 'lg'
  primaryColor?: string
  className?: string
}

const sizeClass = {
  sm: 'h-10 w-10 text-sm',
  md: 'h-14 w-14 text-base',
  lg: 'h-20 w-20 text-xl',
} as const

export function ProfileAvatarButton({
  size = 'sm',
  primaryColor = '#0f6866',
  className,
}: ProfileAvatarButtonProps) {
  const { user, uploadAvatar, removeAvatar } = useAuth()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!user) return null

  const hasPhoto = Boolean(user.avatarUrl)

  return (
    <div ref={rootRef} className={classNames('relative shrink-0', className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        title="Change profile photo"
        onClick={() => {
          setError(null)
          setOpen((v) => !v)
        }}
        className={classNames(
          'group relative rounded-full outline-none transition focus-visible:ring-2 focus-visible:ring-deep-teal/40',
          sizeClass[size],
        )}
      >
        {hasPhoto ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="h-full w-full rounded-full object-cover"
            style={{ boxShadow: `0 0 0 2px ${primaryColor}33` }}
          />
        ) : (
          <span
            className="flex h-full w-full items-center justify-center rounded-full font-bold tracking-wide text-white"
            style={{ backgroundColor: primaryColor }}
          >
            {user.avatarInitials}
          </span>
        )}
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          <Camera className="h-4 w-4 text-white" />
        </span>
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute top-[calc(100%+0.5rem)] left-0 z-50 w-48 overflow-hidden rounded-xl border border-admin-outline-variant bg-admin-surface-lowest py-1 shadow-[0_12px_28px_rgba(15,104,102,0.16)]"
        >
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-medium text-admin-on-surface hover:bg-admin-surface-low"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            <ImagePlus className="h-4 w-4 text-deep-teal" />
            Upload photo
          </button>
          {hasPhoto ? (
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-medium text-admin-error hover:bg-rose-50"
              onClick={() => {
                removeAvatar()
                setOpen(false)
                setError(null)
              }}
              disabled={busy}
            >
              <Trash2 className="h-4 w-4" />
              Remove photo
            </button>
          ) : null}
          {error ? (
            <p className="border-t border-admin-outline-variant px-3 py-2 text-xs text-admin-error">
              {error}
            </p>
          ) : (
            <p className="border-t border-admin-outline-variant px-3 py-2 text-[11px] text-admin-on-surface-variant">
              JPG, PNG or WebP · max 2 MB
            </p>
          )}
        </div>
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          setBusy(true)
          setError(null)
          try {
            await uploadAvatar(file)
            setOpen(false)
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Upload failed.')
          } finally {
            setBusy(false)
          }
        }}
      />
    </div>
  )
}
