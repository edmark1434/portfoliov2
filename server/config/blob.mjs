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
  const portfolioToken = (
    process.env.PORTFOLIO_BLOB_READ_WRITE_TOKEN || ''
  ).trim()
  const portfolioStoreId = (process.env.PORTFOLIO_BLOB_STORE_ID || '').trim()
  const defaultToken = (process.env.BLOB_READ_WRITE_TOKEN || '').trim()
  const defaultStoreId = (process.env.BLOB_STORE_ID || '').trim()

  const usingPortfolioPrefix = Boolean(portfolioToken || portfolioStoreId)

  let authOptions
  if (portfolioToken) {
    authOptions = { token: portfolioToken }
  } else if (portfolioStoreId) {
    authOptions = { storeId: portfolioStoreId }
  } else if (defaultToken || defaultStoreId) {
    authOptions = {}
  } else {
    throw new Error(
      'Vercel Blob is not configured. Set PORTFOLIO_BLOB_READ_WRITE_TOKEN / PORTFOLIO_BLOB_STORE_ID (or BLOB_READ_WRITE_TOKEN / BLOB_STORE_ID).',
    )
  }

  const rawAccess = (
    process.env.PORTFOLIO_BLOB_ACCESS ||
    process.env.BLOB_ACCESS ||
    (usingPortfolioPrefix ? 'private' : 'public')
  )
    .trim()
    .toLowerCase()

  if (rawAccess !== 'public' && rawAccess !== 'private') {
    throw new Error('BLOB_ACCESS must be either "public" or "private".')
  }

  return {
    access: rawAccess,
    isPrivate: rawAccess === 'private',
    authOptions,
  }
}

export async function createMediaUploadUrl(storageKey, mimeType, sizeBytes) {
  const { access, authOptions } = getBlobConfig()
  const allowedContentTypes = getAllowedContentTypesForMime(mimeType)
  const validUntil = Date.now() + UPLOAD_URL_TTL_MS

  const token = await issueSignedToken({
    ...authOptions,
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
  const { authOptions } = getBlobConfig()
  let result
  try {
    result = await head(storageKey, authOptions)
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

export async function getMediaObject(storageKey, { ifNoneMatch } = {}) {
  const { access, authOptions } = getBlobConfig()
  const result = await get(storageKey, {
    ...authOptions,
    access,
    ...(ifNoneMatch ? { ifNoneMatch } : {}),
  })
  if (!result) {
    return null
  }
  if (result.statusCode === 304) {
    return {
      statusCode: 304,
      body: null,
      contentType: null,
      etag: result.blob?.etag || null,
      size: 0,
    }
  }
  if (result.statusCode !== 200 || !result.stream) {
    return null
  }

  const body = Buffer.from(await new Response(result.stream).arrayBuffer())
  return {
    statusCode: 200,
    body,
    contentType: result.blob?.contentType || null,
    etag: result.blob?.etag || null,
    size: body.byteLength,
  }
}

export async function deleteMediaObject(storageKey) {
  if (!storageKey) return
  const { authOptions } = getBlobConfig()
  try {
    await del(storageKey, authOptions)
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
