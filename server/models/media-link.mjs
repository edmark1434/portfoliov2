import { randomUUID } from 'node:crypto'
import { isUuid } from '../utils/http.mjs'

const STATIC_PLACEHOLDER_URLS = new Set([
  '/art/project-one.svg',
  '/art/project-two.svg',
  '/art/project-three.svg',
  '/art/portrait-placeholder.svg',
  '/art/certificate-default.svg',
])

const API_MEDIA_PATH_RE = /^\/api\/(?:profile\/(?:photo|resume)|media)\/([0-9a-f-]+)(?:\?.*)?$/i

export async function resolveMediaAssetId(
  client,
  { mediaId, url, folder = 'general', fileName = 'asset' } = {},
) {
  if (mediaId === '' || mediaId === null) {
    return null
  }
  if (mediaId !== undefined && isUuid(mediaId)) {
    const check = await client.query(
      `SELECT id FROM media_assets WHERE id = $1 LIMIT 1`,
      [mediaId],
    )
    if (check.rows[0]?.id) {
      return check.rows[0].id
    }
  }

  if (url === undefined) {
    return undefined
  }

  const trimmed = String(url || '').trim()
  if (!trimmed || STATIC_PLACEHOLDER_URLS.has(trimmed)) {
    return null
  }

  if (trimmed.toLowerCase().startsWith('data:')) {
    const error = new Error(
      'Direct data URLs are not allowed. Upload files to Vercel Blob first.',
    )
    error.statusCode = 400
    throw error
  }

  const apiMatch = API_MEDIA_PATH_RE.exec(trimmed)
  if (apiMatch && isUuid(apiMatch[1])) {
    const check = await client.query(
      `SELECT id FROM media_assets WHERE id = $1 LIMIT 1`,
      [apiMatch[1]],
    )
    if (check.rows[0]?.id) {
      return check.rows[0].id
    }
  }

  const existing = await client.query(
    `SELECT id FROM media_assets WHERE file_url = $1 LIMIT 1`,
    [trimmed],
  )
  if (existing.rows[0]?.id) {
    return existing.rows[0].id
  }

  let parsedOk = false
  if (trimmed.startsWith('/')) {
    parsedOk = true
  } else {
    try {
      const parsed = new URL(trimmed)
      parsedOk = parsed.protocol === 'https:' || parsed.protocol === 'http:'
    } catch {
      parsedOk = false
    }
  }
  if (!parsedOk) {
    return null
  }

  const safeFolder = String(folder || 'general').toLowerCase()
  const extMatch = /\.([a-z0-9]{2,5})(?:[?#]|$)/i.exec(trimmed)
  const ext = extMatch ? extMatch[1].toLowerCase() : ''
  const mimeType =
    ext === 'pdf'
      ? 'application/pdf'
      : ext === 'svg'
        ? 'image/svg+xml'
        : ext === 'jpg' || ext === 'jpeg'
          ? 'image/jpeg'
          : ext === 'webp'
            ? 'image/webp'
            : ext === 'gif'
              ? 'image/gif'
              : ext === 'ico'
                ? 'image/x-icon'
                : 'image/png'

  const safeName =
    String(fileName || 'asset')
      .toLowerCase()
      .replace(/[^a-z0-9.-]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 120) || 'asset'

  const inserted = await client.query(
    `INSERT INTO media_assets (file_name, storage_key, file_url, mime_type, file_size, folder)
     VALUES ($1, $2, $3, $4, 1, $5)
     RETURNING id`,
    [safeName, `external/${randomUUID()}`, trimmed, mimeType, safeFolder],
  )
  return inserted.rows[0].id
}
