import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/context/AuthContext'
import { usePlatform } from '@/features/platform/context/PlatformContext'
import {
  clearSessionActivity,
  getLastActivityAt,
  touchSessionActivity,
} from '@/services/authService'

/** Idle logout for customer workspace based on platform settings. */
export function useSessionTimeout() {
  const { logout, isAuthenticated } = useAuth()
  const { state } = usePlatform()
  const navigate = useNavigate()
  const [warning, setWarning] = useState<string | null>(null)
  const warned = useRef(false)

  useEffect(() => {
    if (!isAuthenticated) return
    touchSessionActivity()

    const onActivity = () => {
      touchSessionActivity()
      warned.current = false
      setWarning(null)
    }

    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
    ]
    events.forEach((evt) => window.addEventListener(evt, onActivity, { passive: true }))

    const timeoutMs = Math.max(1, state.settings.sessionTimeoutMinutes) * 60 * 1000
    const warnAt = timeoutMs - 60 * 1000

    const timer = window.setInterval(() => {
      const idle = Date.now() - getLastActivityAt()
      if (idle >= timeoutMs) {
        clearSessionActivity()
        logout()
        navigate('/login', { replace: true })
        return
      }
      if (idle >= warnAt && !warned.current) {
        warned.current = true
        const left = Math.max(1, Math.ceil((timeoutMs - idle) / 1000))
        setWarning(`Session expires in about ${left}s due to inactivity. Move the mouse to stay signed in.`)
      }
    }, 5000)

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, onActivity))
      window.clearInterval(timer)
    }
  }, [isAuthenticated, logout, navigate, state.settings.sessionTimeoutMinutes])

  return warning
}
