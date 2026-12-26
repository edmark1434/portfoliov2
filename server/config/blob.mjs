import {
  BlobNotFoundError,
  del,
  get,
  head,
  issueSignedToken,
  presignUrl,
} from '@vercel/blob'
import './env.mjs'

const ICO_MIME_TYPES = ['image/x-icon', 'image/vnd.microsoft.icon']
const UPLOAD_URL_TTL_MS = 5 * 60 * 1000

export function getAllowedContentTypesForMime(mimeType) {
  const normalized = String(mimeType || '').split(';')[0].trim().toLowerCase()
  if (!normalized) return []
  if (ICO_MIME_TYPES.includes(normalized)) {
    return [...ICO_MIME_TYPES]
  }
  return [normalized]
}

export function isCompatibleContentType(actualContentType, expectedMimeType) {
  const normalizedActual = String(actualContentType || '')
    .split(';')[0]
    .trim()
    .toLowerCase()
  if (!normalizedActual) return false
  return getAllowedContentTypesForMime(expectedMimeType).includes(
    normalizedActual,
  )
}

export function getBlobConfig() {
  const token = (process.env.BLOB_READ_WRITE_TOKEN || '').trim()
  const storeId = (process.env.BLOB_STORE_ID || '').trim()
  if (!token && !storeId) {
    throw new Error(
      'Vercel Blob is not configured. Set BLOB_READ_WRITE_TOKEN (or connect a store with BLOB_STORE_ID and OIDC).',
    )
  }

  const access = (process.env.BLOB_ACCESS || 'public').trim().toLowerCase()
  if (access !== 'public' && access !== 'private') {
    throw new Error('BLOB_ACCESS must be either "public" or "private".')
  }

  return { access }
}

export async function createMediaUploadUrl(storageKey, mimeType, sizeBytes) {
  const { access } = getBlobConfig()
  const allowedContentTypes = getAllowedContentTypesForMime(mimeType)
  const validUntil = Date.now() + UPLOAD_URL_TTL_MS

  const token = await issueSignedToken({
    pathname: storageKey,
    operations: ['put'],
    allowedContentTypes,
    maximumSizeInBytes: sizeBytes,
    validUntil,
  })

  const { presignedUrl } = await presignUrl(token, {
    operation: 'put',
    pathname: storageKey,
    access,
    allowedContentTypes,
    maximumSizeInBytes: sizeBytes,
    addRandomSuffix: false,
    allowOverwrite: false,
    validUntil,
  })

  return { uploadUrl: presignedUrl }
}

export async function verifyUploadedMedia({
  storageKey,
  mimeType,
  sizeBytes,
}) {
  getBlobConfig()
  let result
  try {
    result = await head(storageKey)
  } catch (error) {
    if (
      error instanceof BlobNotFoundError ||
      error?.name === 'BlobNotFoundError'
    ) {
      return { found: false, matches: false, fileUrl: null }
    }
    throw error
  }

  return {
    found: true,
    matches:
      result.size === sizeBytes &&
      isCompatibleContentType(result.contentType, mimeType),
    fileUrl: result.url,
  }
}

export async function getMediaObject(storageKey) {
  const { access } = getBlobConfig()
  const result = await get(storageKey, { access })
  if (!result || result.statusCode !== 200 || !result.stream) {
    return null
  }

  const body = Buffer.from(await new Response(result.stream).arrayBuffer())
  return {
    body,
    contentType: result.blob?.contentType || null,
    size: body.byteLength,
  }
}

export async function deleteMediaObject(storageKey) {
  if (!storageKey) return
  getBlobConfig()
  try {
    await del(storageKey)
  } catch (error) {
    if (
      error instanceof BlobNotFoundError ||
      error?.name === 'BlobNotFoundError'
    ) {
      return
    }
    throw error
  }
}
