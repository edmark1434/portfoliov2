import { pool } from '../config/db.mjs'
import {
  formatDateYmd,
  parseDateOrNull,
  toDbStatus,
  UI_TO_DB_EMPLOYMENT,
} from '../utils/mappers.mjs'

export async function createExperience(b) {
  const result = await pool.query(
    `INSERT INTO experiences (
       position_title, organization_name, employment_type, location,
       description, responsibilities, achievements, start_date, end_date,
       is_current, display_order, status
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     RETURNING id, updated_at`,
    [
      b.position,
      b.organization,
      UI_TO_DB_EMPLOYMENT[b.employmentType] || 'internship',
      b.location || null,
      b.description || null,
      Array.isArray(b.responsibilities) ? b.responsibilities.join('\n') : null,
      Array.isArray(b.achievements) ? b.achievements.join('\n') : null,
      parseDateOrNull(b.startDate) || '2024-01-01',
      b.currentlyWorking ? null : parseDateOrNull(b.endDate),
      Boolean(b.currentlyWorking),
      Number(b.displayOrder) || 0,
      toDbStatus(b.status),
    ],
  )
  return {
    id: result.rows[0].id,
    updatedAt: formatDateYmd(result.rows[0].updated_at),
  }
}

export async function updateExperience(id, b) {
  await pool.query(
    `UPDATE experiences SET
       position_title = COALESCE($2, position_title),
       organization_name = COALESCE($3, organization_name),
       employment_type = COALESCE($4, employment_type),
       location = COALESCE($5, location),
       description = COALESCE($6, description),
       responsibilities = COALESCE($7, responsibilities),
       achievements = COALESCE($8, achievements),
       start_date = COALESCE($9, start_date),
       end_date = $10,
       is_current = COALESCE($11, is_current),
       display_order = COALESCE($12, display_order),
       status = COALESCE($13, status),
       updated_at = NOW()
     WHERE id = $1`,
    [
      id,
      b.position ?? null,
      b.organization ?? null,
      b.employmentType
        ? UI_TO_DB_EMPLOYMENT[b.employmentType] || 'internship'
        : null,
      b.location ?? null,
      b.description ?? null,
      Array.isArray(b.responsibilities) ? b.responsibilities.join('\n') : null,
      Array.isArray(b.achievements) ? b.achievements.join('\n') : null,
      b.startDate ? parseDateOrNull(b.startDate) : null,
      b.currentlyWorking ? null : parseDateOrNull(b.endDate),
      typeof b.currentlyWorking === 'boolean' ? b.currentlyWorking : null,
      typeof b.displayOrder === 'number' ? b.displayOrder : null,
      b.status ? toDbStatus(b.status) : null,
    ],
  )
}

export async function deleteExperience(id) {
  await pool.query(`DELETE FROM experiences WHERE id = $1`, [id])
}
