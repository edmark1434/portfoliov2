import net from 'node:net'

export const ADMIN_LOGIN_TURNSTILE_ACTION = 'admin_login'
const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const DEV_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1'])

export function getTurnstilePublicConfig() {
  const secret = String(process.env.TURNSTILE_SECRET || '').trim()
  const siteKey = String(
    process.env.TURNSTILE_SITE_KEY || process.env.VITE_TURNSTILE_SITE_KEY || '',
  ).trim()

  return {
    enabled: Boolean(secret),
    siteKey,
  }
}

export function isPublicIp(ip) {
  if (typeof ip !== 'string') return false
  const normalized = ip.trim().replace(/^::ffff:/i, '').toLowerCase()
  const ipVersion = net.isIP(normalized)
  if (ipVersion === 0) return false

  if (ipVersion === 4) {
    const [a, b] = normalized.split('.').map(Number)
    if (a === 0 || a === 10 || a === 127) return false
    if (a === 169 && b === 254) return false
    if (a === 172 && b >= 16 && b <= 31) return false
    if (a === 192 && b === 168) return false
    if (a === 100 && b >= 64 && b <= 127) return false
    return true
  }

  // IPv6 loopback, unspecified, ULA (fc00::/7), link-local (fe80::/10)
  if (normalized === '::1' || normalized === '::') return false
  if (
    normalized.startsWith('fc') ||
    normalized.startsWith('fd') ||
    normalized.startsWith('fe8') ||
    normalized.startsWith('fe9') ||
    normalized.startsWith('fea') ||
    normalized.startsWith('feb')
  ) {
    return false
  }
  return true
}

function stripPort(hostHeader) {
  const first = String(hostHeader || '').split(',')[0].trim().toLowerCase()
  if (!first) return ''
  // IPv6 bracketed host or host:port
  if (first.startsWith('[')) {
    const endIdx = first.indexOf(']')
    return endIdx > 0 ? first.slice(1, endIdx) : first
  }
  const colonIdx = first.indexOf(':')
  return colonIdx > 0 ? first.slice(0, colonIdx) : first
}

export function parseAllowedHostnames(
  rawHostnames = process.env.TURNSTILE_HOSTNAMES || '',
  {
    hostHeader = '',
    isProduction = process.env.VERCEL === '1' ||
      process.env.NODE_ENV === 'production',
  } = {},
) {
  const parsed = String(rawHostnames || '')
    .split(',')
    .map((h) => stripPort(h))
    .filter(Boolean)

  if (isProduction) {
    const prodOnly = parsed.filter((h) => !DEV_LOOPBACK_HOSTS.has(h))
    return new Set(prodOnly)
  }

  if (parsed.length > 0) {
    return new Set(parsed)
  }

  const reqHost = stripPort(hostHeader)
  return reqHost ? new Set([reqHost]) : new Set()
}

export async function verifyTurnstileToken({
  token,
  expectedAction = ADMIN_LOGIN_TURNSTILE_ACTION,
  remoteIp = null,
  hostHeader = '',
  fetchImpl = fetch,
} = {}) {
  const secret = String(process.env.TURNSTILE_SECRET || '').trim()
  if (!secret) {
    return { ok: true, skipped: true }
  }

  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) {
    return {
      ok: false,
      reason: 'missing_or_invalid_token',
      error: 'Please complete the Cloudflare bot check before signing in.',
    }
  }

  const isProduction =
    process.env.VERCEL === '1' || process.env.NODE_ENV === 'production'
  const expectedHostnames = parseAllowedHostnames(
    process.env.TURNSTILE_HOSTNAMES || '',
    { hostHeader, isProduction },
  )
  if (expectedHostnames.size === 0) {
    return {
      ok: false,
      reason: 'missing_allowed_hostnames',
      error: 'Bot verification hostname configuration is missing.',
    }
  }

  const params = new URLSearchParams({
    secret,
    response: token,
  })
  if (isPublicIp(remoteIp)) {
    params.set('remoteip', remoteIp.trim().replace(/^::ffff:/i, ''))
  }

  let result
  try {
    const response = await fetchImpl(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: params,
    })
    if (!response.ok) {
      return {
        ok: false,
        reason: `siteverify_http_${response.status}`,
        error: 'Bot verification service returned an error. Please try again.',
      }
    }
    result = await response.json()
  } catch {
    return {
      ok: false,
      reason: 'siteverify_unreachable',
      error: 'Bot verification service is unavailable. Please try again.',
    }
  }

  const hostname = String(result?.hostname || '').trim().toLowerCase()
  const receivedAction = String(result?.action || '').trim()
  const errorCodes = Array.isArray(result?.['error-codes'])
    ? result['error-codes']
    : []

  let reason = ''
  if (result?.success !== true) {
    reason =
      errorCodes.length > 0
        ? `codes: ${errorCodes.join(',')}`
        : 'siteverify_success_false'
  } else if (receivedAction !== expectedAction) {
    reason = `action_mismatch: got "${receivedAction || '(empty)'}"`
  } else if (!expectedHostnames.has(hostname)) {
    reason = `hostname_mismatch: got "${hostname || '(empty)'}"`
  }

  if (reason) {
    console.warn('[TURNSTILE] verification rejected:', {
      reason,
      expectedAction,
      receivedHostname: hostname,
      allowedHostnames: [...expectedHostnames],
    })
    return {
      ok: false,
      reason,
      error: isProduction
        ? 'Cloudflare bot verification failed. Please retry.'
        : `Cloudflare bot verification failed (${reason}). Please retry.`,
    }
  }

  return { ok: true, skipped: false }
}
