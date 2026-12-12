'use client'

import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'

type AdminSubmitButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  isSubmitting?: boolean
  idleLabel: string
  loadingLabel?: string
  variant?: 'primary' | 'outline' | 'danger'
}

export default function AdminSubmitButton({
  isSubmitting = false,
  idleLabel,
  loadingLabel = 'Saving...',
  variant = 'primary',
  disabled,
  className = '',
  type = 'button',
  ...rest
}: AdminSubmitButtonProps) {
  const variantClass =
    variant === 'outline'
      ? 'admin-btn admin-btn--outline'
      : variant === 'danger'
        ? 'admin-btn admin-btn--danger'
        : 'admin-btn'

  return (
    <button
      {...rest}
      aria-busy={isSubmitting || undefined}
      className={`${variantClass} admin-btn--submit ${className}`.trim()}
      disabled={Boolean(disabled || isSubmitting)}
      type={type}
    >
      {isSubmitting && (
        <Loader2
          aria-hidden="true"
          className="admin-btn-spinner"
          size={14}
          strokeWidth={2.2}
        />
      )}
      <span>{isSubmitting ? loadingLabel : idleLabel}</span>
    </button>
  )
}
