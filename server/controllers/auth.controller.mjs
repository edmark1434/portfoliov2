import * as authModel from '../models/auth.model.mjs'
import { resolveAdminSession } from '../middleware/auth.middleware.mjs'
import {
  buildClearSessionCookie,
  buildSessionCookie,
  DEFAULT_SESSION_TTL_SECONDS,
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  isPgCryptHash,
  isSecureRequest,
  loginRateLimiter,
  parseCookies,
  REMEMBER_SESSION_TTL_SECONDS,
  SESSION_COOKIE_NAME,
  validateNewPassword,
  validateUsername,
  verifyDummyPassword,
  verifyPassword,
  verifySameOrigin,
} from '../utils/auth.mjs'
import { getClientIp, readJsonBody, sendJson } from '../utils/http.mjs'
import {
  ADMIN_LOGIN_TURNSTILE_ACTION,
  getTurnstilePublicConfig,
  verifyTurnstileToken,
} from '../utils/turnstile.mjs'

async function verifyStoredAdminPassword(user, plainPassword) {
  if (!user || typeof user.password_hash !== 'string') {
    verifyDummyPassword(plainPassword)
    return false
  }
  if (user.password_hash.startsWith('scrypt:')) {
    return verifyPassword(plainPassword, user.password_hash)
  }
  if (isPgCryptHash(user.password_hash)) {
    return authModel.verifyPgCryptPassword(user.id, plainPassword)
  }
  // Reject plaintext or unrecognized hash formats
  verifyDummyPassword(plainPassword)
  return false
}

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' }

export async function loginHandler(req, res) {
  const originCheck = verifySameOrigin(req)
  if (!originCheck.ok) {
    sendJson(
      res,
      403,
      { error: originCheck.error || 'Cross-origin request blocked.' },
      NO_STORE_HEADERS,
    )
    return
  }

  const body = await readJsonBody(req)
  const identifier = String(body.identifier || body.username || body.email || '').trim()
  const password = typeof body.password === 'string' ? body.password : ''
  const rememberMe = Boolean(body.rememberMe)

  if (!identifier || !password) {
    sendJson(
      res,
      400,
      { error: 'Please enter both your username/email and password.' },
      NO_STORE_HEADERS,
    )
    return
  }

  const ip = getClientIp(req) || 'unknown'
  const rateKey = `${ip}|${identifier.toLowerCase()}`
  const limitStatus = loginRateLimiter.check(rateKey)
  if (!limitStatus.allowed) {
    sendJson(
      res,
      429,
      {
        error: `Too many failed sign-in attempts. Try again in ${Math.ceil(limitStatus.retryAfterSeconds / 60)} minute(s).`,
        retryAfterSeconds: limitStatus.retryAfterSeconds,
      },
      {
        ...NO_STORE_HEADERS,
        'Retry-After': String(limitStatus.retryAfterSeconds),
      },
    )
    return
  }

  const turnstileToken = String(
    body['cf-turnstile-response'] || body.turnstileToken || '',
  ).trim()
  const turnstileCheck = await verifyTurnstileToken({
    token: turnstileToken,
    expectedAction: ADMIN_LOGIN_TURNSTILE_ACTION,
    remoteIp: ip === 'unknown' ? null : ip,
    hostHeader: req.headers?.['x-forwarded-host'] || req.headers?.host || '',
  })
  if (!turnstileCheck.ok) {
    loginRateLimiter.recordFailure(rateKey)
    await authModel.logAuthAudit({
      action: 'LOGIN_BOT_BLOCKED',
      description: turnstileCheck.reason
        ? `Turnstile check failed for "${identifier}" (${turnstileCheck.reason})`
        : `Turnstile check failed for "${identifier}"`,
      req,
    })
    sendJson(
      res,
      403,
      {
        error: turnstileCheck.error,
        code: 'TURNSTILE_FAILED',
      },
      NO_STORE_HEADERS,
    )
    return
  }

  const user = await authModel.findAdminByIdentifier(identifier)
  if (!user || !user.is_active) {
    verifyDummyPassword(password)
    loginRateLimiter.recordFailure(rateKey)
    await authModel.logAuthAudit({
      action: 'LOGIN_FAILED',
      description: `Failed sign-in attempt for "${identifier}"`,
      req,
    })
    sendJson(
      res,
      401,
      { error: 'Invalid username/email or password.' },
      NO_STORE_HEADERS,
    )
    return
  }

  const valid = await verifyStoredAdminPassword(user, password)
  if (!valid) {
    const afterFailure = loginRateLimiter.recordFailure(rateKey)
    await authModel.logAuthAudit({
      adminUserId: user.id,
      action: 'LOGIN_FAILED',
      entityId: user.id,
      description: `Invalid password attempt for ${user.username}`,
      req,
    })
    if (!afterFailure.allowed) {
      sendJson(
        res,
        429,
        {
          error: `Too many failed sign-in attempts. Try again in ${Math.ceil(afterFailure.retryAfterSeconds / 60)} minute(s).`,
          retryAfterSeconds: afterFailure.retryAfterSeconds,
        },
        {
          ...NO_STORE_HEADERS,
          'Retry-After': String(afterFailure.retryAfterSeconds),
        },
      )
      return
    }
    sendJson(
      res,
      401,
      { error: 'Invalid username/email or password.' },
      NO_STORE_HEADERS,
    )
    return
  }

  loginRateLimiter.reset(rateKey)

  const ttlSeconds = rememberMe
    ? REMEMBER_SESSION_TTL_SECONDS
    : DEFAULT_SESSION_TTL_SECONDS
  const rawToken = generateSessionToken()
  const tokenHash = hashSessionToken(rawToken)
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000)

  await authModel.createAdminSession({
    adminUserId: user.id,
    sessionTokenHash: tokenHash,
    ipAddress: getClientIp(req),
    userAgent: req.headers?.['user-agent'] || null,
    expiresAt,
  })
  await authModel.touchAdminLastLogin(user.id)
  await authModel.logAuthAudit({
    adminUserId: user.id,
    action: 'LOGIN',
    entityId: user.id,
    description: `Admin signed in (${user.username})`,
    req,
  })

  const cookie = buildSessionCookie(rawToken, {
    maxAgeSeconds: ttlSeconds,
    secure: isSecureRequest(req),
  })

  sendJson(
    res,
    200,
    {
      authenticated: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
      },
    },
    {
      ...NO_STORE_HEADERS,
      'Set-Cookie': cookie,
    },
  )
}

export async function sessionHandler(req, res) {
  const turnstile = getTurnstilePublicConfig()
  try {
    const session = await resolveAdminSession(req)
    sendJson(
      res,
      200,
      {
        authenticated: Boolean(session),
        user: session?.user ?? null,
        turnstile,
      },
      NO_STORE_HEADERS,
    )
  } catch (error) {
    console.error('[AUTH] session verification failed:', error)
    sendJson(
      res,
      503,
      {
        authenticated: false,
        user: null,
        turnstile,
        error: 'Authentication database is currently unavailable.',
      },
      NO_STORE_HEADERS,
    )
  }
}

export async function logoutHandler(req, res) {
  const originCheck = verifySameOrigin(req)
  if (!originCheck.ok) {
    sendJson(
      res,
      403,
      { error: originCheck.error || 'Cross-origin request blocked.' },
      NO_STORE_HEADERS,
    )
    return
  }

  const cookies = parseCookies(req?.headers?.cookie)
  const rawToken = cookies[SESSION_COOKIE_NAME]
  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken)
    const session = await authModel
      .findActiveSessionByTokenHash(tokenHash)
      .catch(() => null)
    await authModel.revokeSessionByTokenHash(tokenHash).catch(() => {})
    if (session) {
      await authModel.logAuthAudit({
        adminUserId: session.user_id,
        action: 'LOGOUT',
        entityId: session.user_id,
        description: `Admin signed out (${session.username})`,
        req,
      })
    }
  }

  sendJson(
    res,
    200,
    { ok: true },
    {
      ...NO_STORE_HEADERS,
      'Set-Cookie': buildClearSessionCookie({ secure: isSecureRequest(req) }),
    },
  )
}

export async function changePasswordHandler(req, res) {
  if (!req.adminUser?.id) {
    sendJson(
      res,
      400,
      { error: 'Password changes require an active user session.' },
      NO_STORE_HEADERS,
    )
    return
  }

  const body = await readJsonBody(req)
  const currentPassword =
    typeof body.currentPassword === 'string' ? body.currentPassword : ''
  const newPassword =
    typeof body.newPassword === 'string' ? body.newPassword : ''

  if (!currentPassword) {
    sendJson(
      res,
      400,
      { error: 'Please enter your current password.' },
      NO_STORE_HEADERS,
    )
    return
  }

  const policy = validateNewPassword(newPassword)
  if (!policy.valid) {
    sendJson(res, 400, { error: policy.error }, NO_STORE_HEADERS)
    return
  }

  const user = await authModel.findAdminById(req.adminUser.id)
  if (!user || !(await verifyStoredAdminPassword(user, currentPassword))) {
    sendJson(
      res,
      400,
      { error: 'Current password is incorrect.' },
      NO_STORE_HEADERS,
    )
    return
  }

  const nextHash = hashPassword(newPassword)
  await authModel.updateAdminPasswordHash(user.id, nextHash)
  const revokedOtherSessions = await authModel.revokeOtherSessions(
    user.id,
    req.adminSessionId,
  )
  await authModel.logAuthAudit({
    adminUserId: user.id,
    action: 'CHANGE_PASSWORD',
    entityId: user.id,
    description: `Updated admin password (${revokedOtherSessions} other session(s) revoked)`,
    req,
  })

  sendJson(
    res,
    200,
    { ok: true, revokedOtherSessions },
    NO_STORE_HEADERS,
  )
}

export async function updateAccountHandler(req, res) {
  if (!req.adminUser?.id) {
    sendJson(
      res,
      400,
      { error: 'Account updates require an active user session.' },
      NO_STORE_HEADERS,
    )
    return
  }

  const body = await readJsonBody(req)
  const check = validateUsername(body.username)
  if (!check.valid) {
    sendJson(res, 400, { error: check.error }, NO_STORE_HEADERS)
    return
  }

  const currentPassword =
    typeof body.currentPassword === 'string' ? body.currentPassword : ''
  if (!currentPassword) {
    sendJson(
      res,
      400,
      { error: 'Please enter your current password to confirm username changes.' },
      NO_STORE_HEADERS,
    )
    return
  }

  const user = await authModel.findAdminById(req.adminUser.id)
  if (!user || !(await verifyStoredAdminPassword(user, currentPassword))) {
    sendJson(
      res,
      400,
      { error: 'Current password is incorrect.' },
      NO_STORE_HEADERS,
    )
    return
  }

  if (check.normalized === user.username) {
    sendJson(
      res,
      200,
      {
        ok: true,
        unchanged: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          fullName: user.full_name,
        },
      },
      NO_STORE_HEADERS,
    )
    return
  }

  const taken = await authModel.isUsernameTaken(check.normalized, user.id)
  if (taken) {
    sendJson(
      res,
      409,
      { error: 'That username is already in use.' },
      NO_STORE_HEADERS,
    )
    return
  }

  const updated = await authModel.updateAdminUsername(user.id, check.normalized)
  if (!updated) {
    sendJson(res, 404, { error: 'Admin user not found.' }, NO_STORE_HEADERS)
    return
  }

  await authModel.logAuthAudit({
    adminUserId: user.id,
    action: 'UPDATE_USERNAME',
    entityId: user.id,
    description: `Changed admin username from "${user.username}" to "${updated.username}"`,
    req,
  })

  sendJson(
    res,
    200,
    {
      ok: true,
      user: {
        id: updated.id,
        username: updated.username,
        email: updated.email,
        fullName: updated.full_name,
      },
    },
    NO_STORE_HEADERS,
  )
}

export async function revokeOtherSessionsHandler(req, res) {
  if (!req.adminUser?.id) {
    sendJson(
      res,
      400,
      { error: 'Session management requires an active user session.' },
      NO_STORE_HEADERS,
    )
    return
  }

  const revokedCount = await authModel.revokeOtherSessions(
    req.adminUser.id,
    req.adminSessionId,
  )
  await authModel.logAuthAudit({
    adminUserId: req.adminUser.id,
    action: 'REVOKE_SESSIONS',
    entityId: req.adminUser.id,
    description: `Revoked ${revokedCount} other admin session(s)`,
    req,
  })

  sendJson(res, 200, { ok: true, revokedCount }, NO_STORE_HEADERS)
}

export async function securityOverviewHandler(req, res) {
  const userId = req.adminUser?.id || null

  const [sessions, events] = await Promise.all([
    userId
      ? authModel.listActiveSessionsForUser(userId, req.adminSessionId)
      : Promise.resolve([]),
    authModel.listSecurityAuditLogs(20),
  ])

  sendJson(
    res,
    200,
    {
      user: req.adminUser,
      sessions,
      events,
    },
    NO_STORE_HEADERS,
  )
}
