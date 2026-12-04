import { pool } from '../config/db.mjs'
import { formatDateYmd } from '../utils/mappers.mjs'

export async function createMediaAsset(b) {
  const storageKey = `${String(b.folder || 'general').toLowerCase()}/${Date.now()}-${b.fileName}`
  const mimeType =
    b.fileType === 'SVG'
      ? 'image/svg+xml'
      : b.fileType === 'PNG'
        ? 'image/png'
        : b.fileType === 'JPEG'
          ? 'image/jpeg'
          : b.fileType === 'WebP'
            ? 'image/webp'
            : b.fileType === 'PDF'
              ? 'application/pdf'
              : 'application/octet-stream'

  const result = await pool.query(
    `INSERT INTO media_assets (file_name, storage_key, file_url, mime_type, file_size, folder)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id, created_at`,
    [
      b.fileName,
      storageKey,
      b.url || null,
      mimeType,
      Number(b.sizeBytes) || 0,
      String(b.folder || 'general').toLowerCase(),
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
       file_name = COALESCE($2, file_name),
       file_url = COALESCE($3, file_url),
       folder = COALESCE($4, folder)
     WHERE id = $1`,
    [
      id,
      b.fileName ?? null,
      b.url ?? null,
      b.folder ? String(b.folder).toLowerCase() : null,
    ],
  )
}

export async function deleteMediaAsset(id) {
  await pool.query(`DELETE FROM media_assets WHERE id = $1`, [id])
}
