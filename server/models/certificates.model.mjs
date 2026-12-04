import { pool } from '../config/db.mjs'
import { isUuid } from '../utils/http.mjs'
import { formatDateYmd, parseDateOrNull } from '../utils/mappers.mjs'
import {
  CERTIFICATE_CATEGORIES,
  validateVerificationUrl,
} from '../utils/certificate-validation.mjs'

function mapCertificateRow(r) {
  return {
    id: r.id,
    title: r.title,
    issuer: r.issuer,
    category: CERTIFICATE_CATEGORIES.includes(r.category) ? r.category : 'Other',
    description: r.description || '',
    credentialId: r.credential_id || '',
    verificationUrl: r.verification_url || '',
    issueDate: formatDateYmd(r.issue_date),
    expirationDate: r.expiration_date ? formatDateYmd(r.expiration_date) : '',
    mediaAssetId: r.media_asset_id || '',
    previewUrl: r.media_url || '/art/certificate-default.svg',
    mediaFileName: r.media_file_name || '',
    mediaMimeType: r.media_mime_type || '',
    isFeatured: Boolean(r.is_featured),
    isPublished: Boolean(r.is_published),
    sortOrder: Number(r.sort_order) || 0,
    createdAt: formatDateYmd(r.created_at),
    updatedAt: formatDateYmd(r.updated_at),
  }
}

export async function listCertificates({ publishedOnly = false } = {}) {
  const whereClause = publishedOnly ? 'WHERE c.is_published = true' : ''
  const result = await pool.query(
    `SELECT
       c.*,
       m.file_url AS media_url,
       m.file_name AS media_file_name,
       m.mime_type AS media_mime_type
     FROM certificates c
     LEFT JOIN media_assets m ON m.id = c.media_asset_id
     ${whereClause}
     ORDER BY c.sort_order ASC, c.issue_date DESC, c.created_at DESC`,
  )
  return result.rows.map(mapCertificateRow)
}

export async function createCertificate(b) {
  const issueDate = parseDateOrNull(b.issueDate ?? b.issue_date)
  const expirationDate = parseDateOrNull(b.expirationDate ?? b.expiration_date)
  const urlCheck = validateVerificationUrl(
    b.verificationUrl ?? b.verification_url,
  )
  const mediaAssetId =
    b.mediaAssetId && isUuid(b.mediaAssetId)
      ? b.mediaAssetId
      : b.media_asset_id && isUuid(b.media_asset_id)
        ? b.media_asset_id
        : null

  const result = await pool.query(
    `INSERT INTO certificates (
       title, issuer, category, description, credential_id, verification_url,
       issue_date, expiration_date, media_asset_id, is_featured, is_published, sort_order
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     RETURNING id, created_at, updated_at`,
    [
      String(b.title).trim(),
      String(b.issuer).trim(),
      CERTIFICATE_CATEGORIES.includes(b.category) ? b.category : 'Other',
      b.description ? String(b.description).trim() : null,
      b.credentialId ?? b.credential_id ?? null,
      urlCheck.normalized || null,
      issueDate,
      expirationDate,
      mediaAssetId,
      Boolean(b.isFeatured ?? b.is_featured),
      Boolean(b.isPublished ?? b.is_published),
      Number(b.sortOrder ?? b.sort_order) || 0,
    ],
  )

  return {
    id: result.rows[0].id,
    createdAt: formatDateYmd(result.rows[0].created_at),
    updatedAt: formatDateYmd(result.rows[0].updated_at),
  }
}

export async function updateCertificate(id, b) {
  const rawUrl = b.verificationUrl ?? b.verification_url
  const hasUrl = rawUrl !== undefined
  const urlCheck = hasUrl ? validateVerificationUrl(rawUrl) : null

  const rawMediaId = b.mediaAssetId ?? b.media_asset_id
  const mediaAssetId =
    rawMediaId === ''
      ? null
      : rawMediaId && isUuid(rawMediaId)
        ? rawMediaId
        : undefined

  const rawIssueDate = b.issueDate ?? b.issue_date
  const rawExpDate = b.expirationDate ?? b.expiration_date

  await pool.query(
    `UPDATE certificates SET
       title = COALESCE($2, title),
       issuer = COALESCE($3, issuer),
       category = COALESCE($4, category),
       description = COALESCE($5, description),
       credential_id = COALESCE($6, credential_id),
       verification_url = CASE WHEN $7::boolean THEN $8 ELSE verification_url END,
       issue_date = COALESCE($9, issue_date),
       expiration_date = CASE WHEN $10::boolean THEN $11 ELSE expiration_date END,
       media_asset_id = CASE WHEN $12::boolean THEN $13 ELSE media_asset_id END,
       is_featured = COALESCE($14, is_featured),
       is_published = COALESCE($15, is_published),
       sort_order = COALESCE($16, sort_order),
       updated_at = NOW()
     WHERE id = $1`,
    [
      id,
      b.title !== undefined ? String(b.title).trim() : null,
      b.issuer !== undefined ? String(b.issuer).trim() : null,
      b.category !== undefined && CERTIFICATE_CATEGORIES.includes(b.category)
        ? b.category
        : null,
      b.description !== undefined ? String(b.description).trim() : null,
      b.credentialId !== undefined || b.credential_id !== undefined
        ? String(b.credentialId ?? b.credential_id ?? '').trim() || null
        : null,
      hasUrl,
      hasUrl ? urlCheck.normalized || null : null,
      rawIssueDate ? parseDateOrNull(rawIssueDate) : null,
      rawExpDate !== undefined,
      rawExpDate ? parseDateOrNull(rawExpDate) : null,
      mediaAssetId !== undefined,
      mediaAssetId ?? null,
      typeof (b.isFeatured ?? b.is_featured) === 'boolean'
        ? (b.isFeatured ?? b.is_featured)
        : null,
      typeof (b.isPublished ?? b.is_published) === 'boolean'
        ? (b.isPublished ?? b.is_published)
        : null,
      typeof (b.sortOrder ?? b.sort_order) === 'number'
        ? (b.sortOrder ?? b.sort_order)
        : null,
    ],
  )
}

export async function deleteCertificate(id) {
  await pool.query(`DELETE FROM certificates WHERE id = $1`, [id])
}
