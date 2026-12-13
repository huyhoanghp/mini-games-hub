import { createContext, useCallback, useContext, useState } from 'react'
import type { ReactNode } from 'react'

interface ToastContextValue {
  toast: (message: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)
  const toast = useCallback((msg: string) => {
    setMessage(msg)
    window.setTimeout(() => {
      setMessage((current) => (current === msg ? null : current))
    }, 2200)
  }, [])
  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {message && <div className="toast" role="status">{message}</div>}
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
