'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import { apiRequest } from '@/lib/api'

export type AdminAuthUser = {
  id: string
  username: string
  email: string
  fullName: string
}

export type AdminAuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export type TurnstileConfig = {
  enabled: boolean
  siteKey: string
}

type LoginParams = {
  identifier: string
  password: string
  rememberMe?: boolean
  turnstileToken?: string
}

type LoginResult =
  | { ok: true; user: AdminAuthUser }
  | { ok: false; error: string; status?: number }

type AdminAuthContextValue = {
  status: AdminAuthStatus
  user: AdminAuthUser | null
  turnstile: TurnstileConfig
  authError: string | null
  login: (params: LoginParams) => Promise<LoginResult>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
  markUnauthenticated: () => void
  updateUser: (nextUser: AdminAuthUser) => void
}

const ADMIN_CACHE_KEY = 'edmark-portfolio-admin-cms-v12'
const ENV_TURNSTILE_SITE_KEY = String(
  import.meta.env.VITE_TURNSTILE_SITE_KEY || '',
).trim()

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null)

export function AdminAuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AdminAuthStatus>('loading')
  const [user, setUser] = useState<AdminAuthUser | null>(null)
  const [turnstile, setTurnstile] = useState<TurnstileConfig>({
    enabled: false,
    siteKey: ENV_TURNSTILE_SITE_KEY,
  })
  const [authError, setAuthError] = useState<string | null>(null)

  const refreshSession = useCallback(async () => {
    setStatus('loading')
    setAuthError(null)
    const res = await apiRequest<{
      authenticated: boolean
      user: AdminAuthUser | null
      turnstile?: { enabled?: boolean; siteKey?: string }
      error?: string
    }>('/api/admin/auth/session', {
      cache: 'no-store',
      timeoutMs: 10000,
    })

    if (!res.ok) {
      setUser(null)
      setStatus('unauthenticated')
      setAuthError(res.error || 'Unable to verify admin session.')
      return
    }

    if (res.data.turnstile) {
      setTurnstile({
        enabled: Boolean(res.data.turnstile.enabled),
        siteKey: res.data.turnstile.siteKey || ENV_TURNSTILE_SITE_KEY,
      })
    }

    if (res.data.authenticated && res.data.user) {
      setUser(res.data.user)
      setStatus('authenticated')
    } else {
      setUser(null)
      setStatus('unauthenticated')
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshSession()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refreshSession])

  const login = useCallback(
    async ({
      identifier,
      password,
      rememberMe,
      turnstileToken,
    }: LoginParams): Promise<LoginResult> => {
      setAuthError(null)
      const res = await apiRequest<{
        authenticated: boolean
        user: AdminAuthUser
      }>('/api/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          rememberMe: Boolean(rememberMe),
          'cf-turnstile-response': turnstileToken || '',
        }),
        timeoutMs: 12000,
      })

      if (!res.ok || !res.data?.authenticated || !res.data.user) {
        const message = res.ok
          ? 'Sign-in failed. Please try again.'
          : res.error || 'Invalid credentials.'
        setAuthError(message)
        return {
          ok: false,
          error: message,
          status: res.ok ? 401 : res.status,
        }
      }

      setUser(res.data.user)
      setStatus('authenticated')
      return { ok: true, user: res.data.user }
    },
    [],
  )

  const logout = useCallback(async () => {
    await apiRequest<{ ok: boolean }>('/api/admin/auth/logout', {
      method: 'POST',
      timeoutMs: 8000,
    }).catch(() => null)

    try {
      window.localStorage.removeItem(ADMIN_CACHE_KEY)
    } catch {
      // Ignore storage errors
    }

    setUser(null)
    setStatus('unauthenticated')
    setAuthError(null)
  }, [])

  const markUnauthenticated = useCallback(() => {
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  const updateUser = useCallback((nextUser: AdminAuthUser) => {
    setUser(nextUser)
  }, [])

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      status,
      user,
      turnstile,
      authError,
      login,
      logout,
      refreshSession,
      markUnauthenticated,
      updateUser,
    }),
    [
      status,
      user,
      turnstile,
      authError,
      login,
      logout,
      refreshSession,
      markUnauthenticated,
      updateUser,
    ],
  )

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider')
  }
  return ctx
}
