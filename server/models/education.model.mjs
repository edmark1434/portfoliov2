import { pool } from '../config/db.mjs'
import { formatDateYmd, parseDateOrNull, toDbStatus } from '../utils/mappers.mjs'

export async function createEducation(b) {
  const result = await pool.query(
    `INSERT INTO education (
       institution_name, degree, location, description, achievements,
       start_date, end_date, is_current, display_order, status
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     RETURNING id, updated_at`,
    [
      b.institution,
      b.degree || null,
      b.location || null,
      b.description || null,
      Array.isArray(b.achievements) ? b.achievements.join('\n') : null,
      parseDateOrNull(b.startDate),
      parseDateOrNull(b.endDate),
      Boolean(b.currentlyEnrolled),
      Number(b.displayOrder) || 0,
      toDbStatus(b.status),
    ],
  )
  return {
    id: result.rows[0].id,
    updatedAt: formatDateYmd(result.rows[0].updated_at),
  }
}

export async function updateEducation(id, b) {
  await pool.query(
    `UPDATE education SET
       institution_name = COALESCE($2, institution_name),
       degree = COALESCE($3, degree),
       location = COALESCE($4, location),
       description = COALESCE($5, description),
       achievements = COALESCE($6, achievements),
       start_date = COALESCE($7, start_date),
       end_date = COALESCE($8, end_date),
       is_current = COALESCE($9, is_current),
       display_order = COALESCE($10, display_order),
       status = COALESCE($11, status),
       updated_at = NOW()
     WHERE id = $1`,
    [
      id,
      b.institution ?? null,
      b.degree ?? null,
      b.location ?? null,
      b.description ?? null,
      Array.isArray(b.achievements) ? b.achievements.join('\n') : null,
      b.startDate ? parseDateOrNull(b.startDate) : null,
      b.endDate ? parseDateOrNull(b.endDate) : null,
      typeof b.currentlyEnrolled === 'boolean' ? b.currentlyEnrolled : null,
      typeof b.displayOrder === 'number' ? b.displayOrder : null,
      b.status ? toDbStatus(b.status) : null,
    ],
  )
}

export async function deleteEducation(id) {
  await pool.query(`DELETE FROM education WHERE id = $1`, [id])
}
