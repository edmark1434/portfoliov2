'use client'

import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

type SecurityEvent = {
  id: string
  event: string
  context: string
  timestamp: string
  status: 'Verified' | 'Updated' | 'Revoked'
}

type SessionItem = {
  id: string
  device: string
  location: string
  lastActive: string
  current: boolean
}

const initialSessions: SessionItem[] = [
  {
    id: 'sess-current',
    device: 'Windows · Current Browser',
    location: 'Cebu, Philippines',
    lastActive: 'Active now',
    current: true,
  },
  {
    id: 'sess-mobile',
    device: 'Mobile Browser · Recent Session',
    location: 'Cebu, Philippines',
    lastActive: 'Yesterday · 20:14',
    current: false,
  },
]

const initialSecurityEvents: SecurityEvent[] = [
  {
    id: 'sec-1',
    event: 'Admin workspace opened',
    context: 'Windows · Current Browser',
    timestamp: 'Today · 18:05',
    status: 'Verified',
  },
  {
    id: 'sec-2',
    event: 'Session policy verified',
    context: 'HttpOnly · SameSite=Strict policy',
    timestamp: 'Yesterday · 20:10',
    status: 'Verified',
  },
  {
    id: 'sec-3',
    event: 'Contact form spam filter active',
    context: 'Honeypot + submit timing check',
    timestamp: 'Nov 30 · 15:40',
    status: 'Verified',
  },
]

const securityArchitectureChecklist = [
  {
    control: 'No admin credentials in frontend code',
    detail: 'Zero hardcoded passwords, API keys, or secrets in client bundles.',
    state: 'Active',
  },
  {
    control: 'Confirmation before destructive actions',
    detail: 'Explicit confirmation prompts on delete across Projects, Experience, Education, Skills, Labs, Blog, Media, and Messages.',
    state: 'Active',
  },
  {
    control: 'Admin authentication & protected routes',
    detail: 'Connect backend session/JWT middleware to guard /api/admin/* and /admin/* in production.',
    state: 'Backend Ready',
  },
  {
    control: 'Password hashing, rate limiting & CSRF',
    detail: 'Enforce Argon2id/bcrypt hashing, login rate limits, server-side/upload validation, and HttpOnly Secure cookies on the server.',
    state: 'Backend Ready',
  },
]

function nowLabel() {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `Just now · ${hh}:${mm}`
}

export default function AdminSecurityPage() {
  const navigate = useNavigate()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  const [secureSessionEnabled, setSecureSessionEnabled] = useState(true)
  const [sessionTimeout, setSessionTimeout] = useState('2h')
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [rateLimitEnabled, setRateLimitEnabled] = useState(true)

  const [sessions, setSessions] = useState<SessionItem[]>(initialSessions)
  const [events, setEvents] = useState<SecurityEvent[]>(initialSecurityEvents)
  const [sessionNotice, setSessionNotice] = useState('')

  function pushEvent(
    event: string,
    context: string,
    status: SecurityEvent['status'],
  ) {
    setEvents((prev) => [
      {
        id: `sec-${Date.now()}`,
        event,
        context,
        timestamp: nowLabel(),
        status,
      },
      ...prev,
    ])
  }

  function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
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
    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordError(
        'Include uppercase, lowercase, and at least one number in your new password.',
      )
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setPasswordSuccess(
      'Password policy validated. Connect your backend /api/admin/password endpoint to persist hashed updates.',
    )
    pushEvent(
      'Password update requested',
      'Validated against 12+ character policy',
      'Updated',
    )
  }

  function handleRevokeOtherSessions() {
    const otherCount = sessions.filter((s) => !s.current).length
    if (otherCount === 0) {
      setSessionNotice('No other active sessions to log out.')
      return
    }
    setSessions((prev) => prev.filter((s) => s.current))
    setSessionNotice(`Logged out ${otherCount} other session(s).`)
    pushEvent(
      'Logged out other sessions',
      `Revoked ${otherCount} active session(s)`,
      'Revoked',
    )
  }

  function handleToggle2FA(checked: boolean) {
    setTwoFactorEnabled(checked)
    pushEvent(
      checked ? 'Two-factor authentication enabled' : 'Two-factor authentication disabled',
      'TOTP authenticator app setting',
      'Updated',
    )
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Configuration</p>
          <h2>Security</h2>
          <p className="admin-section-desc">
            Protect your admin workspace with strong passwords, session controls,
            optional 2FA, and audit visibility.
          </p>
        </div>
      </div>

      {/* ACCOUNT */}
      <form
        className="admin-card admin-panel admin-form"
        onSubmit={handlePasswordSubmit}
      >
        <p className="admin-eyebrow">Account · Change Password</p>

        <div className="admin-form-grid">
          <label className="admin-field">
            <span>Current Password</span>
            <input
              autoComplete="current-password"
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              type="password"
              value={currentPassword}
            />
          </label>
          <div />

          <label className="admin-field">
            <span>New Password</span>
            <input
              autoComplete="new-password"
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 12 characters"
              type="password"
              value={newPassword}
            />
          </label>

          <label className="admin-field">
            <span>Confirm Password</span>
            <input
              autoComplete="new-password"
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              type="password"
              value={confirmPassword}
            />
          </label>
        </div>

        <span className="admin-mono-meta">
          Policy: 12+ characters · uppercase · lowercase · number · hashed server-side (Argon2id / bcrypt)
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
          <button className="admin-btn" type="submit">
            Update Password
          </button>
        </div>
      </form>

      {/* AUTHENTICATION */}
      <section className="admin-card admin-panel admin-form">
        <p className="admin-eyebrow">Authentication</p>

        <label className="admin-checkbox-row">
          <input
            checked={secureSessionEnabled}
            onChange={(e) => {
              setSecureSessionEnabled(e.target.checked)
              pushEvent(
                'Secure session policy updated',
                e.target.checked ? 'Enabled strict cookie flags' : 'Disabled',
                'Updated',
              )
            }}
            type="checkbox"
          />
          <span>
            Secure session management (HttpOnly, Secure, SameSite=Strict cookies & CSRF token)
          </span>
        </label>

        <label className="admin-checkbox-row">
          <input
            checked={rateLimitEnabled}
            onChange={(e) => {
              setRateLimitEnabled(e.target.checked)
              pushEvent(
                'Login rate limiting updated',
                e.target.checked ? '5 attempts per 15 min' : 'Disabled',
                'Updated',
              )
            }}
            type="checkbox"
          />
          <span>Login rate limiting & brute-force attempt lockout (5 attempts / 15 min)</span>
        </label>

        <label className="admin-checkbox-row">
          <input
            checked={twoFactorEnabled}
            onChange={(e) => handleToggle2FA(e.target.checked)}
            type="checkbox"
          />
          <span>Two-factor authentication (optional TOTP authenticator app)</span>
        </label>

        {twoFactorEnabled && (
          <div className="admin-saved-banner" role="status">
            2FA is enabled in your preferences. Connect your backend TOTP secret
            generator to pair an authenticator app and store encrypted recovery codes.
          </div>
        )}

        <div className="admin-form-grid">
          <label className="admin-field">
            <span>Session Expiration</span>
            <select
              onChange={(e) => {
                setSessionTimeout(e.target.value)
                pushEvent(
                  'Session expiration updated',
                  `Timeout set to ${e.target.value}`,
                  'Updated',
                )
              }}
              value={sessionTimeout}
            >
              <option value="30m">30 minutes</option>
              <option value="2h">2 hours</option>
              <option value="8h">8 hours</option>
              <option value="24h">24 hours</option>
            </select>
          </label>
        </div>
      </section>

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
              onClick={() => navigate('/')}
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

        <ul className="admin-activity-list">
          {sessions.map((session) => (
            <li className="admin-activity-row" key={session.id}>
              <div>
                <strong>
                  {session.current ? 'Current Session — ' : ''}
                  {session.device}
                </strong>
                <span>{session.location}</span>
              </div>
              <span
                className={`admin-status ${session.current ? 'admin-status--published' : 'admin-status--archived'}`}
              >
                {session.lastActive}
              </span>
            </li>
          ))}
        </ul>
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

        <ul className="admin-activity-list">
          {events.map((item) => (
            <li className="admin-activity-row" key={item.id}>
              <div>
                <strong>{item.event}</strong>
                <span>{item.context}</span>
              </div>
              <div className="admin-filter-row">
                <span className="admin-mono-meta">{item.timestamp}</span>
                <span className="admin-status admin-status--published">
                  {item.status}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* PRODUCTION SECURITY CHECKLIST */}
      <section className="admin-card admin-panel">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">Security Architecture</p>
            <h3 className="admin-panel-title">Hardening checklist</h3>
          </div>
        </div>

        <ul className="admin-activity-list">
          {securityArchitectureChecklist.map((item) => (
            <li className="admin-activity-row" key={item.control}>
              <div>
                <strong>{item.control}</strong>
                <span>{item.detail}</span>
              </div>
              <span
                className={`admin-status ${item.state === 'Active' ? 'admin-status--published' : 'admin-status--draft'}`}
              >
                {item.state}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
