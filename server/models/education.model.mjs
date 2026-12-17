import { pool } from '../config/db.mjs'
import { resolveMediaAssetId } from './media-link.mjs'
import { formatDateYmd, parseDateOrNull, toDbStatus } from '../utils/mappers.mjs'

export async function createEducation(b) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const institutionMediaId = await resolveMediaAssetId(client, {
      mediaId: b.institutionMediaId,
      url: b.schoolLogo,
      folder: 'education',
      fileName: `${b.institution || 'institution'}-logo`,
    })
    const result = await client.query(
      `INSERT INTO education (
         institution_name, degree, location, description, achievements,
         institution_media_id, start_date, end_date, is_current, display_order, status
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id, updated_at`,
      [
        b.institution,
        b.degree || null,
        b.location || null,
        b.description || null,
        Array.isArray(b.achievements) ? b.achievements.join('\n') : null,
        institutionMediaId ?? null,
        parseDateOrNull(b.startDate),
        parseDateOrNull(b.endDate),
        Boolean(b.currentlyEnrolled),
        Number(b.displayOrder) || 0,
        toDbStatus(b.status),
      ],
    )
    await client.query('COMMIT')
    return {
      id: result.rows[0].id,
      updatedAt: formatDateYmd(result.rows[0].updated_at),
    }
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function updateEducation(id, b) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const institutionMediaId = await resolveMediaAssetId(client, {
      mediaId: b.institutionMediaId,
      url: b.schoolLogo,
      folder: 'education',
      fileName: `${b.institution || 'institution'}-logo`,
    })
    await client.query(
      `UPDATE education SET
         institution_name = COALESCE($2, institution_name),
         degree = COALESCE($3, degree),
         location = COALESCE($4, location),
         description = COALESCE($5, description),
         achievements = COALESCE($6, achievements),
         institution_media_id = CASE WHEN $7::boolean THEN $8::uuid ELSE institution_media_id END,
         start_date = COALESCE($9, start_date),
         end_date = COALESCE($10, end_date),
         is_current = COALESCE($11, is_current),
         display_order = COALESCE($12, display_order),
         status = COALESCE($13, status),
         updated_at = NOW()
       WHERE id = $1`,
      [
        id,
        b.institution ?? null,
        b.degree ?? null,
        b.location ?? null,
        b.description ?? null,
        Array.isArray(b.achievements) ? b.achievements.join('\n') : null,
        institutionMediaId !== undefined,
        institutionMediaId ?? null,
        b.startDate ? parseDateOrNull(b.startDate) : null,
        b.endDate ? parseDateOrNull(b.endDate) : null,
        typeof b.currentlyEnrolled === 'boolean' ? b.currentlyEnrolled : null,
        typeof b.displayOrder === 'number' ? b.displayOrder : null,
        b.status ? toDbStatus(b.status) : null,
      ],
    )
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function deleteEducation(id) {
  await pool.query(`DELETE FROM education WHERE id = $1`, [id])
}
