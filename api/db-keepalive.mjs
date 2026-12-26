import { handleSchedule } from '@vercel/schedules'
import { pool } from '../server/config/db.mjs'

export const POST = handleSchedule(async (metadata) => {
  await pool.query('SELECT setting_key FROM website_settings LIMIT 1')
  console.log(
    `[db-keepalive] ok executionId=${metadata.executionId} scheduledAt=${metadata.scheduledAt.toISOString()}`,
  )
})
