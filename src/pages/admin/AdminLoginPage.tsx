'use client'

import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react'
import TurnstileWidget from '@/components/admin/turnstile-widget'
import { useAdminAuth } from '@/context/admin-auth'

function getSafeRedirectPath(rawFrom: unknown): string {
  if (typeof rawFrom !== 'string') return '/admin/dashboard'
  const trimmed = rawFrom.trim()
  if (
    !trimmed.startsWith('/admin') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/admin/login')
  ) {
    return '/admin/dashboard'
  }
  return trimmed
}

export default function AdminLoginPage() {
  const { status, turnstile, authError, login } = useAdminAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const redirectTo = getSafeRedirectPath(
    (location.state as { from?: string } | null)?.from,
  )

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  if (status === 'authenticated') {
    return <Navigate replace to={redirectTo} />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')

    if (!identifier.trim()) {
      setFormError('Please enter your admin username or email.')
      return
    }
    if (!password) {
      setFormError('Please enter your password.')
      return
    }
    if (turnstile.enabled && !turnstile.siteKey) {
      setFormError(
        'Cloudflare Turnstile is enabled on the server, but TURNSTILE_SITE_KEY is missing.',
      )
      return
    }
    if (turnstile.enabled && !turnstileToken) {
      setFormError('Please complete the Cloudflare bot check before signing in.')
      return
    }

    setSubmitting(true)
    const result = await login({
      identifier: identifier.trim(),
      password,
      rememberMe,
      turnstileToken,
    })
    setSubmitting(false)

    if (!result.ok) {
      setFormError(result.error)
      if (turnstile.enabled) {
        setTurnstileToken('')
        setTurnstileResetKey((n) => n + 1)
      }
      return
    }

    navigate(redirectTo, { replace: true })
  }

  const displayedError = formError || authError || ''

  return (
    <main className="admin-login-shell">
      <div className="admin-login-frame">
        <div className="admin-login-header">
          <div className="admin-login-mark" aria-hidden="true">
            <ShieldCheck size={20} strokeWidth={1.8} />
          </div>
          <div>
            <p className="admin-login-eyebrow">Protected Workspace</p>
            <h1 className="admin-login-title">Admin CRM Sign In</h1>
          </div>
        </div>

        <p className="admin-login-subtitle">
          Authenticate with your administrator credentials to manage projects,
          experience, messages, and portfolio settings.
        </p>

        <form className="admin-login-form" noValidate onSubmit={handleSubmit}>
          <div className="admin-login-field">
            <label htmlFor="admin-identifier">Username or Email</label>
            <input
              autoComplete="username"
              autoFocus
              id="admin-identifier"
              name="identifier"
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Username or email"
              required
              type="text"
              value={identifier}
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="admin-password">Password</label>
            <div className="admin-login-password-wrap">
              <input
                autoComplete="current-password"
                id="admin-password"
                name="password"
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="admin-login-toggle-pw"
                onClick={() => setShowPassword((prev) => !prev)}
                type="button"
              >
                {showPassword ? (
                  <EyeOff aria-hidden="true" size={16} />
                ) : (
                  <Eye aria-hidden="true" size={16} />
                )}
              </button>
            </div>
          </div>

          <label className="admin-login-remember">
            <input
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              type="checkbox"
            />
            <span>Keep me signed in for 7 days</span>
          </label>

          {turnstile.enabled &&
            (turnstile.siteKey ? (
              <TurnstileWidget
                action="admin_login"
                onError={(msg) => setFormError(msg)}
                onToken={(token) => {
                  setTurnstileToken(token)
                  if (token) setFormError('')
                }}
                resetKey={turnstileResetKey}
                siteKey={turnstile.siteKey}
              />
            ) : (
              <p className="admin-turnstile-status">
                TURNSTILE_SITE_KEY is not configured in environment variables.
              </p>
            ))}

          {displayedError && (
            <div className="admin-login-alert" role="alert">
              {displayedError}
            </div>
          )}

          <button
            className="admin-login-submit"
            disabled={submitting || status === 'loading'}
            type="submit"
          >
            <Lock aria-hidden="true" size={15} />
            <span>
              {submitting
                ? 'Signing in…'
                : status === 'loading'
                  ? 'Checking session…'
                  : 'Sign In to Admin CRM'}
            </span>
          </button>
        </form>

        <div className="admin-login-footer">
          <Link className="admin-login-back" to="/">
            <ArrowLeft aria-hidden="true" size={14} />
            <span>Back to Portfolio</span>
          </Link>
          <span className="admin-login-security-note">
            HttpOnly · SameSite=Strict
          </span>
        </div>
      </div>
    </main>
  )
}
