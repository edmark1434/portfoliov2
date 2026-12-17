'use client'

import type { PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { useAdminAuth } from '@/context/admin-auth'

export default function AdminAuthGuard({ children }: PropsWithChildren) {
  const { status } = useAdminAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <div className="admin-auth-gate" role="status" aria-live="polite">
        <div className="admin-auth-gate-card">
          <span className="admin-auth-badge" aria-hidden="true">
            <Shield size={18} strokeWidth={1.9} />
          </span>
          <p className="admin-auth-gate-title">Verifying admin session…</p>
          <p className="admin-auth-gate-sub">
            Checking session cookie and security middleware.
          </p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    const requestedPath = `${location.pathname}${location.search}`
    return (
      <Navigate
        replace
        state={{ from: requestedPath }}
        to="/admin/login"
      />
    )
  }

  return <>{children}</>
}
