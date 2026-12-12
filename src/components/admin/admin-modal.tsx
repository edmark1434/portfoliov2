'use client'

import { useEffect, useId, type PropsWithChildren } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'

export type AdminModalSize = 'sm' | 'md' | 'lg' | 'xl'

export type AdminModalEditorProps = {
  modalMode?: boolean
  recordId?: string | null
  onSuccess?: () => void
  onCancel?: () => void
  onSubmittingChange?: (submitting: boolean) => void
}

export type AdminModalProps = PropsWithChildren<{
  open: boolean
  title: string
  subtitle?: string
  size?: AdminModalSize
  preventClose?: boolean
  onClose: () => void
}>

export default function AdminModal({
  open,
  title,
  subtitle,
  size = 'lg',
  preventClose = false,
  onClose,
  children,
}: AdminModalProps) {
  const titleId = useId()
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !preventClose) {
        event.preventDefault()
        onClose()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, preventClose, onClose])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          aria-labelledby={titleId}
          aria-modal="true"
          className="admin-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.1 : 0.2 }}
          onClick={() => {
            if (!preventClose) onClose()
          }}
          role="dialog"
        >
          <motion.div
            className={`admin-modal-panel admin-modal-panel--${size}`}
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.98 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.98 }
            }
            transition={{
              duration: shouldReduceMotion ? 0.1 : 0.24,
              ease: [0.16, 1, 0.3, 1],
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div className="admin-modal-heading">
                <h2 className="admin-modal-title" id={titleId}>
                  {title}
                </h2>
                {subtitle && <p className="admin-modal-subtitle">{subtitle}</p>}
              </div>
              <button
                aria-label="Close modal"
                className="admin-modal-close"
                disabled={preventClose}
                onClick={() => {
                  if (!preventClose) onClose()
                }}
                title={preventClose ? 'Please wait while saving...' : 'Close'}
                type="button"
              >
                <X size={18} strokeWidth={2} />
              </button>
            </div>
            <div className="admin-modal-body" data-lenis-prevent>
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
