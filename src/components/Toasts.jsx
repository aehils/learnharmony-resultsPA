import { createContext, useContext, useState, useCallback } from 'react'
import { Bell, CheckCircle2, X } from 'lucide-react'

const ToastContext = createContext(null)

let toastSeq = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])

  const push = useCallback(
    (toast) => {
      toastSeq += 1
      const id = toastSeq
      setToasts((t) => [...t, { id, ...toast }])
      setTimeout(() => dismiss(id), toast.duration ?? 4000)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex w-[22rem] max-w-[90vw] flex-col gap-2">
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function Toast({ toast, onDismiss }) {
  const Icon = toast.variant === 'nudge' ? Bell : CheckCircle2
  const accent =
    toast.variant === 'nudge'
      ? 'text-amber-500'
      : 'text-emerald-500'
  return (
    <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-lg ring-1 ring-black/5">
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${accent}`} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800">{toast.title}</p>
        {toast.body && <p className="mt-0.5 text-xs text-slate-500">{toast.body}</p>}
      </div>
      <button
        onClick={onDismiss}
        className="rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within a ToastProvider')
  return ctx
}
