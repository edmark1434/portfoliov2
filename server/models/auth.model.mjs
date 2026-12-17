import { pool } from '../config/db.mjs'
import { getClientIp, isUuid } from '../utils/http.mjs'
import { formatDateTimeShort } from '../utils/mappers.mjs'

export async function findAdminByIdentifier(identifier) {
  const res = await pool.query(
    `SELECT id, username, email, password_hash, full_name, is_active, last_login_at
     FROM admin_users
     WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1)
     LIMIT 1`,
    [identifier],
  )
  return res.rows[0] || null
}

export async function findAdminById(id) {
  const res = await pool.query(
    `SELECT id, username, email, password_hash, full_name, is_active, last_login_at
     FROM admin_users
     WHERE id = $1
     LIMIT 1`,
    [id],
  )
  return res.rows[0] || null
}

export async function createAdminSession({
  adminUserId,
  sessionTokenHash,
  ipAddress,
  userAgent,
  expiresAt,
}) {
  const res = await pool.query(
    `INSERT INTO admin_sessions (admin_user_id, session_token_hash, ip_address, user_agent, expires_at)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, expires_at, created_at`,
    [adminUserId, sessionTokenHash, ipAddress, userAgent || null, expiresAt],
  )
  return res.rows[0]
}

export async function findActiveSessionByTokenHash(sessionTokenHash) {
  const res = await pool.query(
    `SELECT
       s.id AS session_id,
       s.expires_at,
       u.id AS user_id,
       u.username,
       u.email,
       u.full_name,
       u.is_active
     FROM admin_sessions s
     INNER JOIN admin_users u ON u.id = s.admin_user_id
     WHERE s.session_token_hash = $1
       AND s.revoked_at IS NULL
       AND s.expires_at > NOW()
       AND u.is_active = true
     LIMIT 1`,
    [sessionTokenHash],
  )
  return res.rows[0] || null
}

export async function touchAdminLastLogin(adminUserId) {
  await pool.query(
    `UPDATE admin_users
     SET last_login_at = NOW(), updated_at = NOW()
     WHERE id = $1`,
    [adminUserId],
  )
}

export async function revokeSessionByTokenHash(sessionTokenHash) {
  await pool.query(
    `UPDATE admin_sessions
     SET revoked_at = NOW()
     WHERE session_token_hash = $1 AND revoked_at IS NULL`,
    [sessionTokenHash],
  )
}

export async function revokeOtherSessions(adminUserId, keepSessionId) {
  const res = keepSessionId
    ? await pool.query(
        `UPDATE admin_sessions
         SET revoked_at = NOW()
         WHERE admin_user_id = $1 AND id <> $2 AND revoked_at IS NULL
         RETURNING id`,
        [adminUserId, keepSessionId],
      )
    : await pool.query(
        `UPDATE admin_sessions
         SET revoked_at = NOW()
         WHERE admin_user_id = $1 AND revoked_at IS NULL
         RETURNING id`,
        [adminUserId],
      )
  return res.rows.length
}

export async function updateAdminPasswordHash(adminUserId, passwordHash) {
  await pool.query(
    `UPDATE admin_users
     SET password_hash = $1, updated_at = NOW()
     WHERE id = $2`,
    [passwordHash, adminUserId],
  )
}

export async function verifyPgCryptPassword(adminUserId, plainPassword) {
  const res = await pool.query(
    `SELECT (password_hash = crypt($1, password_hash)) AS valid
     FROM admin_users
     WHERE id = $2 AND is_active = true
     LIMIT 1`,
    [plainPassword, adminUserId],
  )
  return Boolean(res.rows[0]?.valid)
}

export async function isUsernameTaken(username, excludeUserId) {
  const res = await pool.query(
    `SELECT id
     FROM admin_users
     WHERE LOWER(username) = LOWER($1) AND id <> $2
     LIMIT 1`,
    [username, excludeUserId],
  )
  return res.rows.length > 0
}

export async function updateAdminUsername(adminUserId, username) {
  const res = await pool.query(
    `UPDATE admin_users
     SET username = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING id, username, email, full_name`,
    [username, adminUserId],
  )
  return res.rows[0] || null
}

export async function listActiveSessionsForUser(adminUserId, currentSessionId) {
  const res = await pool.query(
    `SELECT id, ip_address, user_agent, expires_at, created_at
     FROM admin_sessions
     WHERE admin_user_id = $1
       AND revoked_at IS NULL
       AND expires_at > NOW()
     ORDER BY created_at DESC`,
    [adminUserId],
  )
  return res.rows.map((row) => ({
    id: row.id,
    ipAddress: row.ip_address ? String(row.ip_address) : 'Local',
    userAgent: row.user_agent || 'Browser session',
    createdAt: formatDateTimeShort(row.created_at),
    expiresAt: formatDateTimeShort(row.expires_at),
    current: row.id === currentSessionId,
  }))
}

export async function listSecurityAuditLogs(limit = 20) {
  const res = await pool.query(
    `SELECT id, action, entity_type, description, ip_address, created_at
     FROM audit_logs
     ORDER BY created_at DESC
     LIMIT $1`,
    [limit],
  )
  return res.rows.map((row) => ({
    id: row.id,
    action: row.action,
    entityType: row.entity_type || 'system',
    description: row.description || '',
    ipAddress: row.ip_address ? String(row.ip_address) : 'Local',
    timestamp: formatDateTimeShort(row.created_at),
  }))
}

export async function logAuthAudit({
  adminUserId = null,
  action,
  entityId = null,
  description = '',
  req = null,
}) {
  try {
    await pool.query(
      `INSERT INTO audit_logs (admin_user_id, action, entity_type, entity_id, description, ip_address)
       VALUES ($1, $2, 'admin_auth', $3, $4, $5)`,
      [
        isUuid(adminUserId) ? adminUserId : null,
        action,
        isUuid(entityId) ? entityId : null,
        description,
        getClientIp(req),
      ],
    )
  } catch {
    // Non-blocking audit log
  }
}
