import { pool } from '../config/db.mjs'
import { formatDateYmd } from '../utils/mappers.mjs'

export async function getMediaAssetById(id) {
  const result = await pool.query(
    `SELECT id, storage_key, folder, mime_type, file_name, file_url
     FROM media_assets
     WHERE id = $1
     LIMIT 1`,
    [id],
  )
  return result.rows[0] || null
}

export async function getProfilePhoto(id) {
  const result = await pool.query(
    `SELECT m.storage_key, m.mime_type
     FROM profile p
     JOIN media_assets m ON m.id = p.profile_media_id
     WHERE p.profile_media_id = $1
       AND m.folder = 'profile'
       AND m.mime_type LIKE 'image/%'
     LIMIT 1`,
    [id],
  )
  return result.rows[0] || null
}

export async function getProfileResume(id) {
  const result = await pool.query(
    `SELECT m.storage_key, m.mime_type, m.file_name
     FROM profile p
     JOIN media_assets m ON m.id = p.resume_media_id
     WHERE p.resume_media_id = $1
       AND m.mime_type = 'application/pdf'
     LIMIT 1`,
    [id],
  )
  return result.rows[0] || null
}

export async function createMediaAsset(b) {
  if (b.id) {
    const result = await pool.query(
      `INSERT INTO media_assets (id, file_name, storage_key, file_url, mime_type, file_size, folder)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, created_at`,
      [
        b.id,
        b.fileName,
        b.storageKey,
        b.fileUrl,
        b.mimeType,
        b.sizeBytes,
        b.folder,
      ],
    )
    return {
      id: result.rows[0].id,
      uploadedAt: formatDateYmd(result.rows[0].created_at),
    }
  }

  const result = await pool.query(
    `INSERT INTO media_assets (file_name, storage_key, file_url, mime_type, file_size, folder)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id, created_at`,
    [
      b.fileName,
      b.storageKey,
      b.fileUrl,
      b.mimeType,
      b.sizeBytes,
      b.folder,
    ],
  )
  return {
    id: result.rows[0].id,
    uploadedAt: formatDateYmd(result.rows[0].created_at),
  }
}

export async function updateMediaAsset(id, b) {
  await pool.query(
    `UPDATE media_assets SET
       storage_key = COALESCE($2, storage_key),
       file_name = COALESCE($3, file_name),
       file_url = COALESCE($4, file_url),
       mime_type = COALESCE($5, mime_type),
       file_size = COALESCE($6, file_size),
       folder = COALESCE($7, folder)
     WHERE id = $1`,
    [
      id,
      b.storageKey ?? null,
      b.fileName ?? null,
      b.url ?? null,
      b.mimeType ?? null,
      b.sizeBytes ?? null,
      b.folder ? String(b.folder).toLowerCase() : null,
    ],
  )
}

export async function deleteMediaAsset(id) {
  await pool.query(`DELETE FROM media_assets WHERE id = $1`, [id])
}
