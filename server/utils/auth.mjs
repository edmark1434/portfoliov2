import crypto from 'node:crypto'

export const SESSION_COOKIE_NAME = 'portfolio_admin_session'
export const DEFAULT_SESSION_TTL_SECONDS = 8 * 60 * 60 // 8 hours
export const REMEMBER_SESSION_TTL_SECONDS = 7 * 24 * 60 * 60 // 7 days

const DUMMY_SALT = '0123456789abcdef0123456789abcdef'
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])
const PGCRYPT_HASH_REGEX = /^\$(?:2[aby]|5|6)\$/

export function isPgCryptHash(storedHash) {
  return typeof storedHash === 'string' && PGCRYPT_HASH_REGEX.test(storedHash)
}

export function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derivedKey = crypto.scryptSync(plainPassword, salt, 64).toString('hex')
  return `scrypt:${salt}:${derivedKey}`
}

export function verifyPassword(plainPassword, storedHash) {
  if (typeof plainPassword !== 'string' || typeof storedHash !== 'string') {
    return false
  }
  const parts = storedHash.split(':')
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false
  }
  const [, salt, expectedHex] = parts
  if (!salt || !expectedHex || !/^[0-9a-f]+$/i.test(expectedHex)) {
    return false
  }

  try {
    const expectedBuf = Buffer.from(expectedHex, 'hex')
    const derivedBuf = crypto.scryptSync(plainPassword, salt, 64)
    if (expectedBuf.length !== derivedBuf.length) {
      return false
    }
    return crypto.timingSafeEqual(expectedBuf, derivedBuf)
  } catch {
    return false
  }
}

export function verifyDummyPassword(plainPassword) {
  const password = typeof plainPassword === 'string' ? plainPassword : ''
  // Equalize CPU work for unknown usernames so timing does not leak account existence
  crypto.scryptSync(password, DUMMY_SALT, 64)
  return false
}

export function validateNewPassword(password) {
  if (typeof password !== 'string' || password.length < 12) {
    return {
      valid: false,
      error: 'New password must be at least 12 characters long.',
    }
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return {
      valid: false,
      error: 'Include uppercase, lowercase, and at least one number in your new password.',
    }
  }
  return { valid: true }
}

const USERNAME_REGEX = /^[a-zA-Z0-9._-]+$/

export function validateUsername(username) {
  const normalized = typeof username === 'string' ? username.trim() : ''
  if (normalized.length < 3 || normalized.length > 50) {
    return {
      valid: false,
      error: 'Username must be between 3 and 50 characters.',
    }
  }
  if (!USERNAME_REGEX.test(normalized)) {
    return {
      valid: false,
      error: 'Username may only contain letters, numbers, dots, underscores, and hyphens.',
    }
  }
  return { valid: true, normalized }
}

export function generateSessionToken() {
  return crypto.randomBytes(32).toString('base64url')
}

export function hashSessionToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken || '')).digest('hex')
}

export function parseCookies(cookieHeader) {
  if (!cookieHeader || typeof cookieHeader !== 'string') {
    return {}
  }
  const result = {}
  for (const segment of cookieHeader.split(';')) {
    const eqIndex = segment.indexOf('=')
    if (eqIndex <= 0) continue
    const key = segment.slice(0, eqIndex).trim()
    const rawVal = segment.slice(eqIndex + 1).trim()
    if (!key) continue
    try {
      result[key] = decodeURIComponent(rawVal)
    } catch {
      result[key] = rawVal
    }
  }
  return result
}

export function isSecureRequest(req) {
  if (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') {
    return true
  }
  const proto = String(req?.headers?.['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase()
  if (proto === 'https') {
    return true
  }
  return Boolean(req?.socket?.encrypted)
}

export function buildSessionCookie(
  token,
  { maxAgeSeconds = DEFAULT_SESSION_TTL_SECONDS, secure = false } = {},
) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ]
  if (secure) {
    parts.push('Secure')
  }
  return parts.join('; ')
}

export function buildClearSessionCookie({ secure = false } = {}) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ]
  if (secure) {
    parts.push('Secure')
  }
  return parts.join('; ')
}

export function verifySameOrigin(req) {
  const method = String(req?.method || 'GET').toUpperCase()
  if (!MUTATING_METHODS.has(method)) {
    return { ok: true }
  }

  const hostHeader = String(
    req?.headers?.['x-forwarded-host'] || req?.headers?.host || '',
  )
    .split(',')[0]
    .trim()
    .toLowerCase()

  const originHeader = req?.headers?.origin
  const refererHeader = req?.headers?.referer
  const sourceHeader = originHeader || refererHeader

  if (!sourceHeader) {
    return { ok: true }
  }

  if (!hostHeader) {
    return { ok: false, error: 'Missing request host header.' }
  }

  try {
    const sourceUrl = new URL(String(sourceHeader))
    if (sourceUrl.host.toLowerCase() !== hostHeader) {
      return { ok: false, error: 'Cross-origin request blocked.' }
    }
    return { ok: true }
  } catch {
    return { ok: false, error: 'Invalid origin header.' }
  }
}

export function timingSafeTokenEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) {
    return false
  }
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) {
    return false
  }
  return crypto.timingSafeEqual(bufA, bufB)
}

// shortcut: in-memory limiter resets on serverless cold starts, upgrade to PostgreSQL/Redis store if multi-instance lockout is needed
export function createLoginRateLimiter({
  maxAttempts = 5,
  windowMs = 15 * 60 * 1000,
} = {}) {
  const buckets = new Map()

  function prune(key, now) {
    const existing = buckets.get(key) || []
    const active = existing.filter((ts) => now - ts < windowMs)
    if (active.length === 0) {
      buckets.delete(key)
    } else {
      buckets.set(key, active)
    }
    return active
  }

  return {
    check(key, now = Date.now()) {
      const active = prune(key, now)
      if (active.length >= maxAttempts) {
        const oldest = active[0]
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((oldest + windowMs - now) / 1000),
        )
        return { allowed: false, retryAfterSeconds, remaining: 0 }
      }
      return {
        allowed: true,
        retryAfterSeconds: 0,
        remaining: Math.max(0, maxAttempts - active.length),
      }
    },

    recordFailure(key, now = Date.now()) {
      const active = prune(key, now)
      active.push(now)
      buckets.set(key, active)
      return this.check(key, now)
    },

    reset(key) {
      buckets.delete(key)
    },
  }
}

export const loginRateLimiter = createLoginRateLimiter()
