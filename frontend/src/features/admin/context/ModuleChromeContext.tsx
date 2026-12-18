import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

interface ModuleChromeSetters {
  setActions: (node: ReactNode) => void
}

/** Stable setters — pages subscribe here so action updates do not re-render them. */
const ModuleChromeSettersContext = createContext<ModuleChromeSetters | null>(null)

/** Action slot consumed only by AdminTopBar. */
const ModuleChromeActionsContext = createContext<ReactNode>(null)

/** Presence flag for PageHeader / role detection (null outside admin chrome). */
export const ModuleChromeContext = createContext<true | null>(null)

export function ModuleChromeProvider({ children }: { children: ReactNode }) {
  const [actions, setActionsState] = useState<ReactNode>(null)
  const setActions = useCallback((node: ReactNode) => {
    setActionsState(node)
  }, [])

  const setters = useMemo(() => ({ setActions }), [setActions])

  return (
    <ModuleChromeContext.Provider value={true}>
      <ModuleChromeSettersContext.Provider value={setters}>
        <ModuleChromeActionsContext.Provider value={actions}>
          {children}
        </ModuleChromeActionsContext.Provider>
      </ModuleChromeSettersContext.Provider>
    </ModuleChromeContext.Provider>
  )
}

export function useModuleChrome() {
  const inChrome = useContext(ModuleChromeContext)
  const actions = useContext(ModuleChromeActionsContext)
  if (!inChrome) throw new Error('useModuleChrome must be used within ModuleChromeProvider')
  return { actions }
}

/**
 * Registers page actions into the shared top bar when inside admin chrome; no-ops elsewhere.
 *
 * Mount/unmount only: inline JSX is a new reference every render, and putting it in
 * effect deps caused setActions → provider re-render → page re-render → infinite loop
 * that froze sidebar navigation after the first click.
 */
export function useModuleActions(actions: ReactNode) {
  const setters = useContext(ModuleChromeSettersContext)
  const actionsRef = useRef(actions)
  actionsRef.current = actions

  useEffect(() => {
    if (!setters) return
    setters.setActions(actionsRef.current)
    return () => setters.setActions(null)
  }, [setters])
}
