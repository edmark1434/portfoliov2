import net from 'node:net'

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(val) {
  return typeof val === 'string' && UUID_REGEX.test(val)
}

export const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
}

export const CORS_HEADERS = {
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token',
}

export function getClientIp(req) {
  const forwarded = req?.headers?.['x-forwarded-for']
  const raw =
    (typeof forwarded === 'string' ? forwarded.split(',')[0] : '') ||
    req?.socket?.remoteAddress ||
    ''
  const normalized = String(raw).trim().replace(/^::ffff:/i, '')
  if (!normalized || net.isIP(normalized) === 0) {
    return null
  }
  return normalized
}

export function sendJson(res, status, payload, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...SECURITY_HEADERS,
    ...CORS_HEADERS,
    ...extraHeaders,
  })
  res.end(JSON.stringify(payload))
}

export function sendNoContent(res, extraHeaders = {}) {
  res.writeHead(204, {
    ...SECURITY_HEADERS,
    ...CORS_HEADERS,
    ...extraHeaders,
  })
  res.end()
}

export function readJsonBody(req) {
  // Vercel serverless runtime may already parse JSON into req.body
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        return Promise.resolve(req.body ? JSON.parse(req.body) : {})
      } catch {
        return Promise.reject(new Error('Invalid JSON payload'))
      }
    }
    return Promise.resolve(req.body ?? {})
  }

  return new Promise((resolve, reject) => {
    let raw = ''
    let bytes = 0
    const MAX_BYTES = 10 * 1024 * 1024
    req.on('data', (chunk) => {
      bytes += chunk.length
      if (bytes > MAX_BYTES) {
        reject(new Error('Payload too large'))
        req.destroy()
        return
      }
      raw += chunk.toString('utf8')
    })
    req.on('end', () => {
      if (!raw) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('Invalid JSON payload'))
      }
    })
    req.on('error', reject)
  })
}
