import { useEffect } from 'react'
import './Toast.css'

export type ToastKind = 'success' | 'error'

export interface ToastState {
  kind: ToastKind
  message: string
}

interface Props {
  toast: ToastState | null
  onClose: () => void
  durationMs?: number
}

export function Toast({ toast, onClose, durationMs = 2000 }: Props) {
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(onClose, durationMs)
    return () => window.clearTimeout(t)
  }, [toast, onClose, durationMs])

  if (!toast) return null

  return (
    <div
      className={`toast toast--${toast.kind}`}
      role="status"
      onClick={onClose}
    >
      {toast.message}
    </div>
  )
}
