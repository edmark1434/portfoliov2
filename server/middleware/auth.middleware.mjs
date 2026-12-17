import { findActiveSessionByTokenHash } from '../models/auth.model.mjs'
import {
  hashSessionToken,
  parseCookies,
  SESSION_COOKIE_NAME,
  verifySameOrigin,
} from '../utils/auth.mjs'
import { sendJson } from '../utils/http.mjs'

export async function resolveAdminSession(req) {
  const cookies = parseCookies(req?.headers?.cookie)
  const rawToken = cookies[SESSION_COOKIE_NAME]
  if (!rawToken) {
    return null
  }

  const tokenHash = hashSessionToken(rawToken)
  const row = await findActiveSessionByTokenHash(tokenHash)
  if (!row) {
    return null
  }

  return {
    sessionId: row.session_id,
    authType: 'session',
    user: {
      id: row.user_id,
      username: row.username,
      email: row.email,
      fullName: row.full_name,
    },
  }
}

export async function requireAdminAuth(req, res) {
  const originCheck = verifySameOrigin(req)
  if (!originCheck.ok) {
    sendJson(
      res,
      403,
      { error: originCheck.error || 'Cross-origin request blocked.' },
      { 'Cache-Control': 'no-store' },
    )
    return null
  }

  const session = await resolveAdminSession(req)
  if (!session) {
    sendJson(
      res,
      401,
      { error: 'Authentication required. Please sign in.' },
      { 'Cache-Control': 'no-store' },
    )
    return null
  }

  req.adminUser = session.user
  req.adminSessionId = session.sessionId
  return session
}
