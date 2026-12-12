import { randomUUID } from 'node:crypto'
import { logAudit } from '../config/db.mjs'
import {
  createMediaUploadUrl,
  getMediaObject,
  getCloudFrontFileUrl,
  verifyUploadedMedia,
} from '../config/s3.mjs'
import * as mediaModel from '../models/media.model.mjs'
import {
  isAdminAuthorized,
  validateCertificateMediaUpload,
} from '../utils/certificate-validation.mjs'
import { isUuid, readJsonBody, sendJson } from '../utils/http.mjs'
import {
  isValidMediaStorageKey,
  normalizeMediaFolder,
  validateMediaUpload,
} from '../utils/media-validation.mjs'

function getValidatedMedia(body) {
  const validation = validateMediaUpload(body)
  const folder = normalizeMediaFolder(body.folder)
  if (!validation.valid) return { error: validation.error }
  if (!folder) return { error: 'Invalid media folder.' }
  return { ...validation, folder }
}

export async function getProfilePhotoHandler(_req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid profile photo ID.' })
    return
  }

  const asset = await mediaModel.getProfilePhoto(params.id)
  if (!asset) {
    sendJson(res, 404, { error: 'Profile photo not found.' })
    return
  }

  const image = await getMediaObject(asset.storage_key)
  if (!image.Body) {
    sendJson(res, 404, { error: 'Profile photo file not found.' })
    return
  }

  const bytes = await image.Body.transformToByteArray()
  res.writeHead(200, {
    'Content-Type': asset.mime_type,
    'Content-Length': bytes.byteLength,
    'Cache-Control': 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(Buffer.from(bytes))
}

export async function createMediaUploadUrlHandler(req, res) {
  if (!isAdminAuthorized(req)) {
    sendJson(res, 401, { error: 'Admin authorization required.' })
    return
  }

  const body = await readJsonBody(req)
  const validated = getValidatedMedia(body)
  if (validated.error) {
    sendJson(res, 400, { error: validated.error })
    return
  }

  if (validated.folder === 'certificates') {
    const check = validateCertificateMediaUpload({
      fileName: validated.fileName,
      mimeType: validated.mimeType,
      sizeBytes: validated.sizeBytes,
    })
    if (!check.valid) {
      sendJson(res, 400, { error: check.error })
      return
    }
  }

  const storageKey = `${validated.folder}/${randomUUID()}.${validated.extension}`
  const upload = await createMediaUploadUrl(storageKey, validated.mimeType)
  sendJson(res, 200, { ...upload, storageKey })
}

export async function createMediaHandler(req, res) {
  if (!isAdminAuthorized(req)) {
    sendJson(res, 401, { error: 'Admin authorization required.' })
    return
  }
  const body = await readJsonBody(req)
  const validated = getValidatedMedia(body)
  if (validated.error) {
    sendJson(res, 400, { error: validated.error })
    return
  }

  if (validated.folder === 'certificates') {
    const check = validateCertificateMediaUpload({
      fileName: validated.fileName,
      mimeType: validated.mimeType,
      sizeBytes: validated.sizeBytes,
    })
    if (!check.valid) {
      sendJson(res, 400, { error: check.error })
      return
    }
  }

  if (
    !isValidMediaStorageKey(
      body.storageKey,
      validated.folder,
      validated.mimeType,
    )
  ) {
    sendJson(res, 400, { error: 'Invalid S3 storage key.' })
    return
  }

  let uploadedObjectMatches
  try {
    uploadedObjectMatches = await verifyUploadedMedia({
      storageKey: body.storageKey,
      mimeType: validated.mimeType,
      sizeBytes: validated.sizeBytes,
    })
  } catch (error) {
    if (error?.$metadata?.httpStatusCode === 404 || error?.name === 'NotFound') {
      sendJson(res, 400, { error: 'Uploaded file was not found in S3.' })
      return
    }
    throw error
  }
  if (!uploadedObjectMatches) {
    sendJson(res, 400, { error: 'Uploaded file metadata does not match.' })
    return
  }

  const fileUrl = getCloudFrontFileUrl(body.storageKey)
  const created = await mediaModel.createMediaAsset({
    ...validated,
    storageKey: body.storageKey,
    fileUrl,
  })
  await logAudit('UPLOAD_MEDIA', 'media_assets', created.id, body.fileName, req)
  sendJson(res, 201, created)
}

export async function updateMediaHandler(req, res, params) {
  if (!isAdminAuthorized(req)) {
    sendJson(res, 401, { error: 'Admin authorization required.' })
    return
  }
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid media ID.' })
    return
  }
  const body = await readJsonBody(req)
  let updates = body
  if (body.storageKey) {
    const validated = getValidatedMedia(body)
    if (validated.error) {
      sendJson(res, 400, { error: validated.error })
      return
    }
    if (
      !isValidMediaStorageKey(
        body.storageKey,
        validated.folder,
        validated.mimeType,
      )
    ) {
      sendJson(res, 400, { error: 'Invalid S3 storage key.' })
      return
    }
    try {
      const uploadedObjectMatches = await verifyUploadedMedia({
        storageKey: body.storageKey,
        mimeType: validated.mimeType,
        sizeBytes: validated.sizeBytes,
      })
      if (!uploadedObjectMatches) {
        sendJson(res, 400, { error: 'Uploaded file metadata does not match.' })
        return
      }
    } catch (error) {
      if (error?.$metadata?.httpStatusCode === 404 || error?.name === 'NotFound') {
        sendJson(res, 400, { error: 'Uploaded file was not found in S3.' })
        return
      }
      throw error
    }
    updates = {
      ...validated,
      storageKey: body.storageKey,
      url: getCloudFrontFileUrl(body.storageKey),
    }
  }
  await mediaModel.updateMediaAsset(params.id, updates)
  sendJson(res, 200, { ok: true })
}

export async function deleteMediaHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid media ID.' })
    return
  }
  await mediaModel.deleteMediaAsset(params.id)
  await logAudit('DELETE_MEDIA', 'media_assets', params.id, params.id, req)
  sendJson(res, 200, { ok: true })
}
