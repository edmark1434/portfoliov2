import pg from 'pg'
import { env } from './env.mjs'
import { isUuid } from '../utils/http.mjs'

const { Pool } = pg

const GLOBAL_POOL_KEY = Symbol.for('portfoliov2.pgPool')

function shouldUseSsl(databaseUrl) {
  if (!databaseUrl) return false
  if (databaseUrl.includes('sslmode=disable')) return false
  if (databaseUrl.includes('sslmode=require')) return true
  return (
    process.env.VERCEL === '1' ||
    (!databaseUrl.includes('localhost') && !databaseUrl.includes('127.0.0.1'))
  )
}

export function getPool() {
  if (!env.databaseUrl) {
    throw new Error(
      'DATABASE_URL is not configured. Set it in the project root .env locally or in Vercel Environment Variables.',
    )
  }

  const existing = globalThis[GLOBAL_POOL_KEY]
  if (existing && existing.databaseUrl === env.databaseUrl) {
    return existing.pool
  }

  if (existing?.pool) {
    existing.pool.end().catch(() => {})
  }

  const poolInstance = new Pool({
    connectionString: env.databaseUrl,
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    allowExitOnIdle: true,
    ssl: shouldUseSsl(env.databaseUrl) ? { rejectUnauthorized: false } : false,
  })

  globalThis[GLOBAL_POOL_KEY] = {
    databaseUrl: env.databaseUrl,
    pool: poolInstance,
  }
  return poolInstance
}

// Proxy object so existing `pool.query(...)` and `pool.connect()` calls work lazily in serverless
export const pool = {
  query: (...args) => getPool().query(...args),
  connect: (...args) => getPool().connect(...args),
}

export async function logAudit(action, entityType, entityId, description, req) {
  try {
    const ip =
      req?.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
      req?.socket?.remoteAddress ||
      null
    await pool.query(
      `INSERT INTO audit_logs (action, entity_type, entity_id, description, ip_address)
       VALUES ($1, $2, $3, $4, $5)`,
      [action, entityType, isUuid(entityId) ? entityId : null, description, ip],
    )
  } catch {
    // Non-blocking audit log
  }
}
