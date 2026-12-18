import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { getScopedSnapshot } from '@/services/platformApi'
import {
  getPlatformState,
  subscribePlatform,
  type PlatformState,
} from '@/services/platformStore'

interface PlatformContextValue {
  /** Full platform state (admin tooling / writes). Prefer `data` for UI lists. */
  state: PlatformState
  /** Role-scoped snapshot for the authenticated user. */
  data: PlatformState
  revisedAt: string
}

const PlatformContext = createContext<PlatformContextValue | null>(null)

function useStoreRevision() {
  return useSyncExternalStore(subscribePlatform, () => getPlatformState().revisedAt, () => 'ssr')
}

export function PlatformProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const revisedAt = useStoreRevision()
  const state = getPlatformState()
  const data = useMemo(() => getScopedSnapshot(user), [user, revisedAt])

  const value = useMemo(
    () => ({
      state,
      data,
      revisedAt,
    }),
    [state, data, revisedAt],
  )

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>
}

export function usePlatform() {
  const ctx = useContext(PlatformContext)
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider')
  return ctx
}
