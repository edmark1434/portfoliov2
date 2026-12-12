'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

export type ToastVariant = 'success' | 'error' | 'info'

export type ToastMessage = {
  id: string
  variant: ToastVariant
  title: string
  description?: string
  durationMs: number
}

type ToastInput = {
  title: string
  description?: string
  durationMs?: number
}

type AdminToastContextValue = {
  showToast: (variant: ToastVariant, input: ToastInput) => string
  success: (title: string, description?: string) => string
  error: (title: string, description?: string) => string
  info: (title: string, description?: string) => string
  dismiss: (id: string) => void
}

const AdminToastContext = createContext<AdminToastContextValue | null>(null)

const MAX_VISIBLE_TOASTS = 4

export function AdminToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())
  const shouldReduceMotion = useReducedMotion()

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const scheduleDismiss = useCallback(
    (id: string, durationMs: number) => {
      const existing = timersRef.current.get(id)
      if (existing) clearTimeout(existing)
      const timer = setTimeout(() => {
        timersRef.current.delete(id)
        setToasts((prev) => prev.filter((item) => item.id !== id))
      }, durationMs)
      timersRef.current.set(id, timer)
    },
    [],
  )

  const showToast = useCallback(
    (variant: ToastVariant, input: ToastInput) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const durationMs =
        input.durationMs ?? (variant === 'error' ? 5500 : 4000)

      const nextToast: ToastMessage = {
        id,
        variant,
        title: input.title,
        description: input.description,
        durationMs,
      }

      setToasts((prev) => {
        const next = [nextToast, ...prev]
        if (next.length > MAX_VISIBLE_TOASTS) {
          const removed = next.slice(MAX_VISIBLE_TOASTS)
          removed.forEach((t) => {
            const timer = timersRef.current.get(t.id)
            if (timer) {
              clearTimeout(timer)
              timersRef.current.delete(t.id)
            }
          })
          return next.slice(0, MAX_VISIBLE_TOASTS)
        }
        return next
      })

      scheduleDismiss(id, durationMs)
      return id
    },
    [scheduleDismiss],
  )

  const success = useCallback(
    (title: string, description?: string) =>
      showToast('success', { title, description }),
    [showToast],
  )

  const error = useCallback(
    (title: string, description?: string) =>
      showToast('error', { title, description }),
    [showToast],
  )

  const info = useCallback(
    (title: string, description?: string) =>
      showToast('info', { title, description }),
    [showToast],
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  const pauseTimer = (id: string) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
  }

  const resumeTimer = (toast: ToastMessage) => {
    scheduleDismiss(toast.id, Math.min(toast.durationMs, 2500))
  }

  const value = useMemo<AdminToastContextValue>(
    () => ({ showToast, success, error, info, dismiss }),
    [dismiss, error, info, showToast, success],
  )

  return (
    <AdminToastContext.Provider value={value}>
      {children}
      <div
        aria-atomic="false"
        aria-live="polite"
        className="admin-toast-viewport"
        role="region"
        aria-label="Notifications"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {toasts.map((toast) => {
            const Icon =
              toast.variant === 'success'
                ? CheckCircle2
                : toast.variant === 'error'
                  ? AlertCircle
                  : Info
            return (
              <motion.div
                key={toast.id}
                layout
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 16, scale: 0.96 }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1 }
                }
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: 24, scale: 0.96 }
                }
                transition={{
                  duration: 0.22,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`admin-toast admin-toast--${toast.variant}`}
                onMouseEnter={() => pauseTimer(toast.id)}
                onMouseLeave={() => resumeTimer(toast)}
                role={toast.variant === 'error' ? 'alert' : 'status'}
              >
                <span aria-hidden="true" className="admin-toast-icon">
                  <Icon size={17} strokeWidth={2} />
                </span>
                <div className="admin-toast-content">
                  <p className="admin-toast-title">{toast.title}</p>
                  {toast.description && (
                    <p className="admin-toast-desc">{toast.description}</p>
                  )}
                </div>
                <button
                  aria-label="Dismiss notification"
                  className="admin-toast-close"
                  onClick={() => dismiss(toast.id)}
                  type="button"
                >
                  <X size={15} strokeWidth={2} />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </AdminToastContext.Provider>
  )
}

export function useAdminToast() {
  const ctx = useContext(AdminToastContext)
  if (!ctx) {
    throw new Error('useAdminToast must be used inside AdminToastProvider')
  }
  return ctx
}
