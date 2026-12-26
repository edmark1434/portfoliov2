import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { resolveAdminSession } from '../middleware/auth.middleware.mjs'
import { routes } from '../routes/index.mjs'
import {
  buildClearSessionCookie,
  buildSessionCookie,
  createLoginRateLimiter,
  hashPassword,
  hashSessionToken,
  isPgCryptHash,
  parseCookies,
  SESSION_COOKIE_NAME,
  timingSafeTokenEqual,
  validateNewPassword,
  validateUsername,
  verifyPassword,
  verifySameOrigin,
} from '../utils/auth.mjs'
import {
  ADMIN_LOGIN_TURNSTILE_ACTION,
  getTurnstilePublicConfig,
  isPublicIp,
  parseAllowedHostnames,
  verifyTurnstileToken,
} from '../utils/turnstile.mjs'

test('hashPassword and verifyPassword support scrypt hashes securely', () => {
  const hash = hashPassword('StrongPass1234')
  assert.ok(hash.startsWith('scrypt:'))
  assert.equal(verifyPassword('StrongPass1234', hash), true)
  assert.equal(verifyPassword('WrongPass1234', hash), false)
  assert.equal(verifyPassword('StrongPass1234', 'invalid-format'), false)
  assert.equal(verifyPassword('StrongPass1234', 'scrypt:abc:zz'), false)
})

test('validateNewPassword enforces 12+ chars with upper, lower, and digit', () => {
  assert.equal(validateNewPassword('Short1A').valid, false)
  assert.equal(validateNewPassword('alllowercase123').valid, false)
  assert.equal(validateNewPassword('ALLUPPERCASE123').valid, false)
  assert.equal(validateNewPassword('NoDigitsHereAtAll').valid, false)
  assert.equal(validateNewPassword('ValidPass2026').valid, true)
})

test('validateUsername enforces length and safe characters', () => {
  assert.equal(validateUsername('ab').valid, false)
  assert.equal(validateUsername('a'.repeat(51)).valid, false)
  assert.equal(validateUsername('bad user!').valid, false)
  const ok = validateUsername('  edmark_01.admin-2  ')
  assert.equal(ok.valid, true)
  assert.equal(ok.normalized, 'edmark_01.admin-2')
})

test('parseCookies and session cookie builders enforce HttpOnly and SameSite=Strict', () => {
  const rawToken = 'tok_abc-123'
  const cookieStr = buildSessionCookie(rawToken, {
    maxAgeSeconds: 3600,
    secure: true,
  })
  assert.ok(cookieStr.includes(`${SESSION_COOKIE_NAME}=${rawToken}`))
  assert.ok(cookieStr.includes('HttpOnly'))
  assert.ok(cookieStr.includes('SameSite=Strict'))
  assert.ok(cookieStr.includes('Secure'))
  assert.ok(cookieStr.includes('Max-Age=3600'))

  const devCookie = buildSessionCookie(rawToken, {
    maxAgeSeconds: 600,
    secure: false,
  })
  assert.equal(devCookie.includes('Secure'), false)

  const cleared = buildClearSessionCookie({ secure: true })
  assert.ok(cleared.includes('Max-Age=0'))
  assert.ok(cleared.includes('HttpOnly'))
  assert.ok(cleared.includes('SameSite=Strict'))

  const parsed = parseCookies(`foo=bar; ${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`)
  assert.equal(parsed.foo, 'bar')
  assert.equal(parsed[SESSION_COOKIE_NAME], rawToken)
})

test('hashSessionToken is deterministic SHA-256 hex', () => {
  const h1 = hashSessionToken('sample-token')
  const h2 = hashSessionToken('sample-token')
  assert.equal(h1, h2)
  assert.equal(h1.length, 64)
  assert.notEqual(h1, 'sample-token')
})

test('createLoginRateLimiter blocks on 6th failure and resets on success', () => {
  const limiter = createLoginRateLimiter({ maxAttempts: 5, windowMs: 60_000 })
  const key = '127.0.0.1|edmark'
  const base = 1_000_000

  for (let i = 0; i < 5; i++) {
    assert.equal(limiter.check(key, base + i * 10).allowed, true)
    limiter.recordFailure(key, base + i * 10)
  }

  const blocked = limiter.check(key, base + 100)
  assert.equal(blocked.allowed, false)
  assert.ok(blocked.retryAfterSeconds > 0)

  limiter.reset(key)
  assert.equal(limiter.check(key, base + 200).allowed, true)
})

test('verifySameOrigin permits same-host and GET requests, blocks cross-origin mutations', () => {
  assert.equal(
    verifySameOrigin({
      method: 'GET',
      headers: { host: 'localhost:5173', origin: 'https://evil.example' },
    }).ok,
    true,
  )

  assert.equal(
    verifySameOrigin({
      method: 'POST',
      headers: { host: 'localhost:5173', origin: 'http://localhost:5173' },
    }).ok,
    true,
  )

  assert.equal(
    verifySameOrigin({
      method: 'POST',
      headers: { host: 'localhost:5173', origin: 'https://evil.example' },
    }).ok,
    false,
  )

  assert.equal(
    verifySameOrigin({
      method: 'DELETE',
      headers: {
        host: 'portfolio.example.com',
        referer: 'https://attacker.example/csrf.html',
      },
    }).ok,
    false,
  )
})

test('timingSafeTokenEqual compares equal-length secrets safely', () => {
  assert.equal(timingSafeTokenEqual('secret-token', 'secret-token'), true)
  assert.equal(timingSafeTokenEqual('secret-token', 'secret-tokeN'), false)
  assert.equal(timingSafeTokenEqual('short', 'longer-secret'), false)
  assert.equal(timingSafeTokenEqual('', ''), false)
})

test('route table protects all admin and mutating CMS endpoints with auth middleware', () => {
  const findRoute = (method, pattern) =>
    routes.find((r) => r.method === method && r.pattern === pattern)

  const protectedRoutes = [
    ['GET', '/api/admin/bootstrap'],
    ['GET', '/api/admin/security/overview'],
    ['POST', '/api/admin/auth/change-password'],
    ['POST', '/api/admin/auth/update-account'],
    ['POST', '/api/admin/auth/revoke-other-sessions'],
    ['POST', '/api/projects'],
    ['PATCH', '/api/projects/:id'],
    ['DELETE', '/api/projects/:id'],
    ['POST', '/api/experiences'],
    ['PATCH', '/api/experiences/:id'],
    ['DELETE', '/api/experiences/:id'],
    ['POST', '/api/education'],
    ['PATCH', '/api/education/:id'],
    ['DELETE', '/api/education/:id'],
    ['POST', '/api/skills'],
    ['PATCH', '/api/skills/:id'],
    ['DELETE', '/api/skills/:id'],
    ['POST', '/api/labs'],
    ['PATCH', '/api/labs/:id'],
    ['DELETE', '/api/labs/:id'],
    ['POST', '/api/articles'],
    ['PATCH', '/api/articles/:id'],
    ['DELETE', '/api/articles/:id'],
    ['POST', '/api/certificates'],
    ['PATCH', '/api/certificates/:id'],
    ['DELETE', '/api/certificates/:id'],
    ['POST', '/api/media/upload-url'],
    ['POST', '/api/media'],
    ['PATCH', '/api/media/:id'],
    ['DELETE', '/api/media/:id'],
    ['PATCH', '/api/messages/:id'],
    ['DELETE', '/api/messages/:id'],
    ['PUT', '/api/profile'],
    ['PUT', '/api/settings'],
  ]

  for (const [method, pattern] of protectedRoutes) {
    const route = findRoute(method, pattern)
    assert.ok(route, `Expected route ${method} ${pattern} to exist`)
    assert.equal(route.auth, 'admin', `Expected ${method} ${pattern} to require admin auth`)
  }

  const publicRoutes = [
    ['GET', '/api/health'],
    ['GET', '/api/portfolio'],
    ['GET', '/api/profile/photo/:id'],
    ['GET', '/api/profile/resume/:id'],
    ['GET', '/api/media/:id'],
    ['POST', '/api/messages'],
    ['POST', '/api/admin/auth/login'],
    ['GET', '/api/admin/auth/session'],
    ['POST', '/api/admin/auth/logout'],
  ]

  for (const [method, pattern] of publicRoutes) {
    const route = findRoute(method, pattern)
    assert.ok(route, `Expected route ${method} ${pattern} to exist`)
    assert.equal(route.auth, 'public', `Expected ${method} ${pattern} to remain public`)
  }
})

test('verifyTurnstileToken skips cleanly when TURNSTILE_SECRET is unset', async () => {
  const prevSecret = process.env.TURNSTILE_SECRET
  try {
    delete process.env.TURNSTILE_SECRET
    const res = await verifyTurnstileToken({ token: '' })
    assert.equal(res.ok, true)
    assert.equal(res.skipped, true)
    assert.equal(getTurnstilePublicConfig().enabled, false)
  } finally {
    if (prevSecret === undefined) delete process.env.TURNSTILE_SECRET
    else process.env.TURNSTILE_SECRET = prevSecret
  }
})

test('verifyTurnstileToken validates token, action, hostname, and fails closed', async () => {
  const prevSecret = process.env.TURNSTILE_SECRET
  const prevHosts = process.env.TURNSTILE_HOSTNAMES
  const prevSiteKey = process.env.TURNSTILE_SITE_KEY
  try {
    process.env.TURNSTILE_SECRET = '1x0000000000000000000000000000000AA'
    process.env.TURNSTILE_SITE_KEY = '1x00000000000000000000AA'
    process.env.TURNSTILE_HOSTNAMES = 'portfolio.example.com,localhost'

    assert.equal(getTurnstilePublicConfig().enabled, true)
    assert.equal(getTurnstilePublicConfig().siteKey, '1x00000000000000000000AA')

    // Missing or overlong token fails closed
    const missing = await verifyTurnstileToken({ token: '' })
    assert.equal(missing.ok, false)

    const tooLong = await verifyTurnstileToken({ token: 'x'.repeat(2049) })
    assert.equal(tooLong.ok, false)

    // Valid response passes and omits non-public remoteip (e.g., ::1)
    let capturedBody = null
    const valid = await verifyTurnstileToken({
      token: 'valid-token',
      remoteIp: '::1',
      hostHeader: 'localhost:5173',
      fetchImpl: async (_url, init) => {
        capturedBody = init.body
        return {
          ok: true,
          json: async () => ({
            success: true,
            action: ADMIN_LOGIN_TURNSTILE_ACTION,
            hostname: 'localhost',
          }),
        }
      },
    })
    assert.equal(valid.ok, true)
    assert.equal(valid.skipped, false)
    assert.equal(capturedBody.has('remoteip'), false)

    // Public IP is forwarded to siteverify
    let publicIpBody = null
    await verifyTurnstileToken({
      token: 'valid-token',
      remoteIp: '203.0.113.10',
      hostHeader: 'localhost:5173',
      fetchImpl: async (_url, init) => {
        publicIpBody = init.body
        return {
          ok: true,
          json: async () => ({
            success: true,
            action: ADMIN_LOGIN_TURNSTILE_ACTION,
            hostname: 'localhost',
          }),
        }
      },
    })
    assert.equal(publicIpBody.get('remoteip'), '203.0.113.10')

    // Mismatched action rejected with explicit reason
    const badAction = await verifyTurnstileToken({
      token: 'valid-token',
      fetchImpl: async () => ({
        ok: true,
        json: async () => ({
          success: true,
          action: 'other_action',
          hostname: 'localhost',
        }),
      }),
    })
    assert.equal(badAction.ok, false)
    assert.ok(badAction.reason.startsWith('action_mismatch'))

    // Mismatched hostname rejected with explicit reason
    const badHost = await verifyTurnstileToken({
      token: 'valid-token',
      fetchImpl: async () => ({
        ok: true,
        json: async () => ({
          success: true,
          action: ADMIN_LOGIN_TURNSTILE_ACTION,
          hostname: 'attacker.example',
        }),
      }),
    })
    assert.equal(badHost.ok, false)
    assert.ok(badHost.reason.startsWith('hostname_mismatch'))

    // Failed siteverify returns Cloudflare error-codes in reason
    const badCode = await verifyTurnstileToken({
      token: 'valid-token',
      fetchImpl: async () => ({
        ok: true,
        json: async () => ({
          success: false,
          'error-codes': ['timeout-or-duplicate'],
        }),
      }),
    })
    assert.equal(badCode.ok, false)
    assert.equal(badCode.reason, 'codes: timeout-or-duplicate')

    // Upstream HTTP 500 fails closed
    const upstreamFail = await verifyTurnstileToken({
      token: 'valid-token',
      fetchImpl: async () => ({ ok: false, status: 500 }),
    })
    assert.equal(upstreamFail.ok, false)

    // Network error fails closed
    const networkFail = await verifyTurnstileToken({
      token: 'valid-token',
      fetchImpl: async () => {
        throw new Error('network down')
      },
    })
    assert.equal(networkFail.ok, false)

    // Production allowlist rejects localhost-only configuration
    const prodHosts = parseAllowedHostnames('localhost,127.0.0.1', {
      isProduction: true,
    })
    assert.equal(prodHosts.size, 0)
  } finally {
    if (prevSecret === undefined) delete process.env.TURNSTILE_SECRET
    else process.env.TURNSTILE_SECRET = prevSecret
    if (prevHosts === undefined) delete process.env.TURNSTILE_HOSTNAMES
    else process.env.TURNSTILE_HOSTNAMES = prevHosts
    if (prevSiteKey === undefined) delete process.env.TURNSTILE_SITE_KEY
    else process.env.TURNSTILE_SITE_KEY = prevSiteKey
  }
})

test('isPublicIp filters loopback and private IP ranges', () => {
  assert.equal(isPublicIp('::1'), false)
  assert.equal(isPublicIp('127.0.0.1'), false)
  assert.equal(isPublicIp('::ffff:127.0.0.1'), false)
  assert.equal(isPublicIp('192.168.1.25'), false)
  assert.equal(isPublicIp('10.0.0.5'), false)
  assert.equal(isPublicIp('203.0.113.42'), true)
  assert.equal(isPublicIp('2001:4860:4860::8888'), true)
})

test('isPgCryptHash recognizes pgcrypto hashes and rejects plaintext or scrypt', () => {
  assert.equal(isPgCryptHash('$2b$12$abcdefghijklmnopqrstuv12345678901234567890'), true)
  assert.equal(isPgCryptHash('$2a$10$abcdefghijklmnopqrstuv12345678901234567890'), true)
  assert.equal(isPgCryptHash('$6$rounds=5000$saltsalt$hashvalue'), true)
  assert.equal(isPgCryptHash('scrypt:1234:abcd'), false)
  assert.equal(isPgCryptHash('plaintext-password'), false)
  assert.equal(isPgCryptHash(''), false)
})

test('resolveAdminSession rejects header token bypasses without a DB session cookie', async () => {
  const prev = process.env.ADMIN_API_TOKEN
  try {
    process.env.ADMIN_API_TOKEN = 'attacker-guessed-token'
    const session = await resolveAdminSession({
      headers: {
        authorization: 'Bearer attacker-guessed-token',
        'x-admin-token': 'attacker-guessed-token',
      },
    })
    assert.equal(session, null)
  } finally {
    if (prev === undefined) delete process.env.ADMIN_API_TOKEN
    else process.env.ADMIN_API_TOKEN = prev
  }
})

test('seed.mjs contains zero admin credential, session, or password traces', () => {
  const testDir = path.dirname(fileURLToPath(import.meta.url))
  const seedSource = fs.readFileSync(
    path.resolve(testDir, '../seed.mjs'),
    'utf8',
  )
  assert.equal(seedSource.includes('INSERT INTO admin_users'), false)
  assert.equal(seedSource.includes('INSERT INTO admin_sessions'), false)
  assert.equal(seedSource.includes('SEED_ADMIN_PASSWORD'), false)
  assert.equal(seedSource.includes('password_hash'), false)
})
