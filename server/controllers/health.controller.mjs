import { pool } from '../config/db.mjs'
import { sendJson } from '../utils/http.mjs'

export async function getHealth(_req, res) {
  await pool.query('SELECT 1')
  sendJson(res, 200, { ok: true, database: 'connected' })
}
