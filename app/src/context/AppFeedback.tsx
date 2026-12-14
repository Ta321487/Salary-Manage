import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Toast, type ToastState } from '../components/Toast'

interface AppFeedbackValue {
  showToast: (toast: ToastState) => void
  dataVersion: number
  bumpData: () => void
  hideNav: boolean
  setHideNav: (hide: boolean) => void
}

const AppFeedbackContext = createContext<AppFeedbackValue | null>(null)

export function AppFeedbackProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const [dataVersion, setDataVersion] = useState(0)
  const [hideNav, setHideNav] = useState(false)

  const showToast = useCallback((next: ToastState) => {
    setToast(next)
  }, [])

  const bumpData = useCallback(() => {
    setDataVersion((v) => v + 1)
  }, [])

  const value = useMemo(
    () => ({ showToast, dataVersion, bumpData, hideNav, setHideNav }),
    [showToast, dataVersion, bumpData, hideNav],
  )

  return (
    <AppFeedbackContext.Provider value={value}>
      {children}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </AppFeedbackContext.Provider>
  )
}

export function useAppFeedback(): AppFeedbackValue {
  const ctx = useContext(AppFeedbackContext)
  if (!ctx) throw new Error('useAppFeedback outside provider')
  return ctx
}
