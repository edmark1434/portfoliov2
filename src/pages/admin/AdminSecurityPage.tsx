'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAdminAuth, type AdminAuthUser } from '@/context/admin-auth'
import { apiRequest } from '@/lib/api'

type SecurityEvent = {
  id: string
  action: string
  entityType: string
  description: string
  ipAddress: string
  timestamp: string
}

type SessionItem = {
  id: string
  ipAddress: string
  userAgent: string
  createdAt: string
  expiresAt: string
  current: boolean
}

const securityArchitectureChecklist = [
  {
    control: 'HttpOnly & SameSite=Strict session cookies',
    detail: 'Session tokens are SHA-256 hashed in PostgreSQL admin_sessions and never exposed to JS.',
    state: 'Active',
  },
  {
    control: 'Central API auth & CSRF origin middleware',
    detail: 'All /api/admin/* and mutating CMS endpoints enforce session authentication and same-origin checks.',
    state: 'Active',
  },
  {
    control: 'Scrypt password hashing & login rate limiting',
    detail: 'Passwords use per-user salted scrypt with timingSafeEqual comparison and 5-attempt lockout.',
    state: 'Active',
  },
  {
    control: 'No admin credentials in frontend code',
    detail: 'Zero hardcoded passwords, API keys, or secrets in client bundles.',
    state: 'Active',
  },
]

function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  visible,
  onToggleVisible,
}: {
  label: string
  value: string
  onChange: (next: string) => void
  placeholder: string
  autoComplete: string
  visible: boolean
  onToggleVisible: () => void
}) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <div className="admin-password-wrap">
        <input
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          type={visible ? 'text' : 'password'}
          value={value}
        />
        <button
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="admin-password-toggle"
          onClick={onToggleVisible}
          type="button"
        >
          {visible ? (
            <EyeOff aria-hidden="true" size={16} />
          ) : (
            <Eye aria-hidden="true" size={16} />
          )}
        </button>
      </div>
    </label>
  )
}

function UsernameSettingsForm({
  user,
  onUserUpdated,
  onOverviewRefresh,
}: {
  user: AdminAuthUser | null
  onUserUpdated: (nextUser: AdminAuthUser) => void
  onOverviewRefresh: () => Promise<void>
}) {
  const [usernameInput, setUsernameInput] = useState(user?.username || '')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    const trimmed = usernameInput.trim()
    if (trimmed.length < 3 || trimmed.length > 50) {
      setError('Username must be between 3 and 50 characters.')
      return
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) {
      setError(
        'Username may only contain letters, numbers, dots, underscores, and hyphens.',
      )
      return
    }
    if (!confirmPassword) {
      setError('Enter your current password to confirm the username update.')
      return
    }

    setSaving(true)
    const res = await apiRequest<{
      ok: boolean
      unchanged?: boolean
      user: AdminAuthUser
    }>('/api/admin/auth/update-account', {
      method: 'POST',
      body: JSON.stringify({
        username: trimmed,
        currentPassword: confirmPassword,
      }),
    })
    setSaving(false)

    if (!res.ok || !res.data?.user) {
      setError(res.ok ? 'Could not update username.' : res.error || 'Could not update username.')
      return
    }

    onUserUpdated(res.data.user)
    setUsernameInput(res.data.user.username)
    setConfirmPassword('')
    setSuccess(
      res.data.unchanged
        ? `Username remains "${res.data.user.username}".`
        : `Username updated to "${res.data.user.username}".`,
    )
    await onOverviewRefresh()
  }

  return (
    <form
      className="admin-card admin-panel admin-form"
      onSubmit={handleSubmit}
    >
      <p className="admin-eyebrow">Account · Admin Username</p>

      <div className="admin-account-summary">
        <div className="admin-account-summary-item">
          <small>Current Username</small>
          <strong>{user?.username || '—'}</strong>
        </div>
        {user?.email && (
          <div className="admin-account-summary-item">
            <small>Account Email</small>
            <strong>{user.email}</strong>
          </div>
        )}
      </div>

      <div className="admin-form-grid">
        <label className="admin-field">
          <span>Username</span>
          <input
            autoComplete="username"
            onChange={(e) => setUsernameInput(e.target.value)}
            placeholder="Enter new username"
            type="text"
            value={usernameInput}
          />
        </label>

        <PasswordField
          autoComplete="current-password"
          label="Confirm with Current Password"
          onChange={setConfirmPassword}
          onToggleVisible={() => setShowConfirmPassword((prev) => !prev)}
          placeholder="Enter current password"
          value={confirmPassword}
          visible={showConfirmPassword}
        />
      </div>

      <span className="admin-mono-meta">
        Allowed: 3–50 characters · letters, numbers, dots (.), underscores (_), hyphens (-)
      </span>

      {error && (
        <div className="admin-alert-banner" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-saved-banner" role="status">
          {success}
        </div>
      )}

      <div className="admin-form-actions">
        <button className="admin-btn" disabled={saving} type="submit">
          {saving ? 'Updating…' : 'Update Username'}
        </button>
      </div>
    </form>
  )
}

export default function AdminSecurityPage() {
  const navigate = useNavigate()
  const { logout, turnstile, updateUser, user } = useAdminAuth()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [updatingPassword, setUpdatingPassword] = useState(false)

  const [sessions, setSessions] = useState<SessionItem[]>([])
  const [events, setEvents] = useState<SecurityEvent[]>([])
  const [loadingOverview, setLoadingOverview] = useState(true)
  const [sessionNotice, setSessionNotice] = useState('')

  const loadSecurityOverview = useCallback(async () => {
    setLoadingOverview(true)
    const res = await apiRequest<{
      sessions: SessionItem[]
      events: SecurityEvent[]
    }>('/api/admin/security/overview', {
      cache: 'no-store',
    })
    setLoadingOverview(false)
    if (res.ok && res.data) {
      setSessions(res.data.sessions || [])
      setEvents(res.data.events || [])
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadSecurityOverview()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadSecurityOverview])

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')

    if (!currentPassword) {
      setPasswordError('Please enter your current password.')
      return
    }
    if (newPassword.length < 12) {
      setPasswordError('New password must be at least 12 characters long.')
      return
    }
    if (
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      setPasswordError(
        'Include uppercase, lowercase, and at least one number in your new password.',
      )
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    setUpdatingPassword(true)
    const res = await apiRequest<{
      ok: boolean
      revokedOtherSessions?: number
    }>('/api/admin/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    })
    setUpdatingPassword(false)

    if (!res.ok) {
      setPasswordError(res.error || 'Could not update password.')
      return
    }

    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    const revoked = res.data?.revokedOtherSessions ?? 0
    setPasswordSuccess(
      revoked > 0
        ? `Password updated and ${revoked} other session(s) signed out.`
        : 'Password updated cleanly.',
    )
    await loadSecurityOverview()
  }

  async function handleRevokeOtherSessions() {
    setSessionNotice('')
    const res = await apiRequest<{ ok: boolean; revokedCount: number }>(
      '/api/admin/auth/revoke-other-sessions',
      { method: 'POST' },
    )
    if (!res.ok) {
      setSessionNotice(res.error || 'Failed to revoke other sessions.')
      return
    }
    const count = res.data?.revokedCount ?? 0
    setSessionNotice(
      count === 0
        ? 'No other active sessions to log out.'
        : `Logged out ${count} other active session(s).`,
    )
    await loadSecurityOverview()
  }

  async function handleSecureLogout() {
    await logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Configuration</p>
          <h2>Security</h2>
          <p className="admin-section-desc">
            Manage username, password credentials, active database sessions, and audit logs for{' '}
            <strong>{user?.username || 'admin'}</strong>.
          </p>
        </div>
      </div>

      {/* ACCOUNT IDENTITY */}
      <UsernameSettingsForm
        key={user?.username || 'admin-username'}
        onOverviewRefresh={loadSecurityOverview}
        onUserUpdated={updateUser}
        user={user}
      />

      {/* CHANGE PASSWORD */}
      <form
        className="admin-card admin-panel admin-form"
        onSubmit={handlePasswordSubmit}
      >
        <p className="admin-eyebrow">Account · Change Password</p>

        <div className="admin-form-grid">
          <PasswordField
            autoComplete="current-password"
            label="Current Password"
            onChange={setCurrentPassword}
            onToggleVisible={() => setShowCurrentPassword((prev) => !prev)}
            placeholder="Enter current password"
            value={currentPassword}
            visible={showCurrentPassword}
          />
          <div aria-hidden="true" className="admin-form-spacer" />

          <PasswordField
            autoComplete="new-password"
            label="New Password"
            onChange={setNewPassword}
            onToggleVisible={() => setShowNewPassword((prev) => !prev)}
            placeholder="Minimum 12 characters"
            value={newPassword}
            visible={showNewPassword}
          />

          <PasswordField
            autoComplete="new-password"
            label="Confirm Password"
            onChange={setConfirmPassword}
            onToggleVisible={() => setShowConfirmPassword((prev) => !prev)}
            placeholder="Re-enter new password"
            value={confirmPassword}
            visible={showConfirmPassword}
          />
        </div>

        <span className="admin-mono-meta">
          Policy: 12+ characters · uppercase · lowercase · number · hashed server-side (scrypt)
        </span>

        {passwordError && (
          <div className="admin-alert-banner" role="alert">
            {passwordError}
          </div>
        )}

        {passwordSuccess && (
          <div className="admin-saved-banner" role="status">
            {passwordSuccess}
          </div>
        )}

        <div className="admin-form-actions">
          <button
            className="admin-btn"
            disabled={updatingPassword}
            type="submit"
          >
            {updatingPassword ? 'Updating…' : 'Update Password'}
          </button>
        </div>
      </form>

      {/* SESSIONS */}
      <section className="admin-card admin-panel">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">Sessions</p>
            <h3 className="admin-panel-title">Active admin sessions</h3>
          </div>
          <div className="admin-form-actions">
            <button
              className="admin-btn admin-btn--outline"
              onClick={handleRevokeOtherSessions}
              type="button"
            >
              Log Out Other Sessions
            </button>
            <button
              className="admin-btn admin-btn--outline"
              onClick={handleSecureLogout}
              type="button"
            >
              Secure Logout
            </button>
          </div>
        </div>

        {sessionNotice && (
          <p className="admin-saved-banner" role="status">
            {sessionNotice}
          </p>
        )}

        {loadingOverview ? (
          <p className="admin-mono-meta">Loading active sessions…</p>
        ) : sessions.length === 0 ? (
          <p className="admin-mono-meta">No database sessions found.</p>
        ) : (
          <ul className="admin-activity-list">
            {sessions.map((session) => (
              <li className="admin-activity-row" key={session.id}>
                <div>
                  <strong>
                    {session.current ? 'Current Session — ' : ''}
                    {session.userAgent}
                  </strong>
                  <span>
                    IP: {session.ipAddress} · Signed in {session.createdAt} · Expires{' '}
                    {session.expiresAt}
                  </span>
                </div>
                <span
                  className={`admin-status ${session.current ? 'admin-status--published' : 'admin-status--archived'}`}
                >
                  {session.current ? 'Active now' : 'Active'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ACTIVITY */}
      <section className="admin-card admin-panel">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">Activity</p>
            <h3 className="admin-panel-title">Login history & security events</h3>
          </div>
          <span className="admin-mono-meta">{events.length} events</span>
        </div>

        {loadingOverview ? (
          <p className="admin-mono-meta">Loading audit log…</p>
        ) : events.length === 0 ? (
          <p className="admin-mono-meta">No recorded security events yet.</p>
        ) : (
          <ul className="admin-activity-list">
            {events.map((item) => (
              <li className="admin-activity-row" key={item.id}>
                <div>
                  <strong>{item.action}</strong>
                  <span>
                    {item.description || item.entityType} · IP {item.ipAddress}
                  </span>
                </div>
                <div className="admin-filter-row">
                  <span className="admin-mono-meta">{item.timestamp}</span>
                  <span className="admin-status admin-status--published">
                    Logged
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* PRODUCTION SECURITY CHECKLIST */}
      <section className="admin-card admin-panel">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">Security Architecture</p>
            <h3 className="admin-panel-title">Active protection controls</h3>
          </div>
        </div>

        <ul className="admin-activity-list">
          <li className="admin-activity-row">
            <div>
              <strong>Cloudflare Turnstile bot verification (Admin Auth)</strong>
              <span>
                Protects POST /api/admin/auth/login with explicit Turnstile widget and server-side Siteverify.
              </span>
            </div>
            <span
              className={`admin-status ${turnstile.enabled ? 'admin-status--published' : 'admin-status--draft'}`}
            >
              {turnstile.enabled ? 'Active' : 'Configure Keys'}
            </span>
          </li>
          {securityArchitectureChecklist.map((item) => (
            <li className="admin-activity-row" key={item.control}>
              <div>
                <strong>{item.control}</strong>
                <span>{item.detail}</span>
              </div>
              <span className="admin-status admin-status--published">
                {item.state}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
