export const MAX_MEDIA_UPLOAD_BYTES = 10 * 1024 * 1024

const MEDIA_TYPES = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/svg+xml': 'svg',
  'image/webp': 'webp',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
  'application/pdf': 'pdf',
}

export function validateMediaUpload({ fileName, mimeType, sizeBytes }) {
  const normalizedName = String(fileName || '').trim()
  const normalizedMimeType = String(mimeType || '').toLowerCase()
  const size = Number(sizeBytes)

  if (!normalizedName || normalizedName.length > 255) {
    return { valid: false, error: 'File name must be between 1 and 255 characters.' }
  }
  if (!Object.hasOwn(MEDIA_TYPES, normalizedMimeType)) {
    return { valid: false, error: 'Unsupported media file type.' }
  }
  if (!Number.isSafeInteger(size) || size <= 0) {
    return { valid: false, error: 'File size must be greater than zero.' }
  }
  if (size > MAX_MEDIA_UPLOAD_BYTES) {
    return { valid: false, error: 'Media files cannot exceed 10 MB.' }
  }

  return {
    valid: true,
    fileName: normalizedName,
    mimeType: normalizedMimeType,
    sizeBytes: size,
    extension: MEDIA_TYPES[normalizedMimeType],
  }
}

export function normalizeMediaFolder(folder) {
  const normalized = String(folder || 'general').trim().toLowerCase()
  return /^[a-z0-9][a-z0-9_-]{0,49}$/.test(normalized)
    ? normalized
    : null
}

export function isValidMediaStorageKey(storageKey, folder, mimeType) {
  const extension = MEDIA_TYPES[String(mimeType || '').toLowerCase()]
  const normalizedFolder = normalizeMediaFolder(folder)
  if (!extension || !normalizedFolder || typeof storageKey !== 'string') {
    return false
  }

  const expectedKey =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
  const [keyFolder, fileName, extra] = storageKey.split('/')
  const id = fileName?.slice(0, -(extension.length + 1))
  return (
    extra === undefined &&
    keyFolder === normalizedFolder &&
    fileName?.endsWith(`.${extension}`) &&
    expectedKey.test(id)
  )
}

export function sanitizeDownloadFileName(fileName, fallback = 'resume.pdf') {
  const base = String(fileName || '')
    .split(/[\\/]/)
    .pop()
    ?.replace(/[\r\n"<>|:*?]/g, '')
    .replace(/[^\x20-\x7E]/g, '')
    .trim()
  return base ? base.slice(0, 180) : fallback
}
