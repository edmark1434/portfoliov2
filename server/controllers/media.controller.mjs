import { randomUUID } from 'node:crypto'
import { logAudit } from '../config/db.mjs'
import {
  createMediaUploadUrl,
  deleteMediaObject,
  getMediaObject,
  verifyUploadedMedia,
} from '../config/blob.mjs'
import * as mediaModel from '../models/media.model.mjs'
import { validateCertificateMediaUpload } from '../utils/certificate-validation.mjs'
import { isUuid, readJsonBody, sendJson } from '../utils/http.mjs'
import {
  isValidMediaStorageKey,
  normalizeMediaFolder,
  sanitizeDownloadFileName,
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
  if (!image?.body) {
    sendJson(res, 404, { error: 'Profile photo file not found.' })
    return
  }

  res.writeHead(200, {
    'Content-Type': asset.mime_type,
    'Content-Length': image.body.byteLength,
    'Cache-Control': 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(image.body)
}

export async function getProfileResumeHandler(_req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid resume ID.' })
    return
  }

  const asset = await mediaModel.getProfileResume(params.id)
  if (!asset) {
    sendJson(res, 404, { error: 'Resume PDF not found.' })
    return
  }

  const pdf = await getMediaObject(asset.storage_key)
  if (!pdf?.body) {
    sendJson(res, 404, { error: 'Resume file not found in storage.' })
    return
  }

  const safeName = sanitizeDownloadFileName(asset.file_name, 'resume.pdf')
  res.writeHead(200, {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${safeName}"`,
    'Content-Length': pdf.body.byteLength,
    'Cache-Control': 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(pdf.body)
}

export async function createMediaUploadUrlHandler(req, res) {
  if (!req.adminUser) {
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
  const upload = await createMediaUploadUrl(
    storageKey,
    validated.mimeType,
    validated.sizeBytes,
  )
  sendJson(res, 200, { ...upload, storageKey })
}

export async function createMediaHandler(req, res) {
  if (!req.adminUser) {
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
    sendJson(res, 400, { error: 'Invalid storage key.' })
    return
  }

  const verification = await verifyUploadedMedia({
    storageKey: body.storageKey,
    mimeType: validated.mimeType,
    sizeBytes: validated.sizeBytes,
  })
  if (!verification.found) {
    sendJson(res, 400, {
      error: 'Uploaded file was not found in Vercel Blob storage.',
    })
    return
  }
  if (!verification.matches || !verification.fileUrl) {
    sendJson(res, 400, { error: 'Uploaded file metadata does not match.' })
    return
  }

  const fileUrl = verification.fileUrl
  const created = await mediaModel.createMediaAsset({
    ...validated,
    storageKey: body.storageKey,
    fileUrl,
  })
  await logAudit('UPLOAD_MEDIA', 'media_assets', created.id, body.fileName, req)
  sendJson(res, 201, { ...created, url: fileUrl })
}

export async function updateMediaHandler(req, res, params) {
  if (!req.adminUser) {
    sendJson(res, 401, { error: 'Admin authorization required.' })
    return
  }
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid media ID.' })
    return
  }
  const existing = await mediaModel.getMediaAssetById(params.id)
  if (!existing) {
    sendJson(res, 404, { error: 'Media asset not found.' })
    return
  }

  const body = await readJsonBody(req)
  let updates = body
  let updatedUrl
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
      sendJson(res, 400, { error: 'Invalid storage key.' })
      return
    }
    const verification = await verifyUploadedMedia({
      storageKey: body.storageKey,
      mimeType: validated.mimeType,
      sizeBytes: validated.sizeBytes,
    })
    if (!verification.found) {
      sendJson(res, 400, {
        error: 'Uploaded file was not found in Vercel Blob storage.',
      })
      return
    }
    if (!verification.matches || !verification.fileUrl) {
      sendJson(res, 400, { error: 'Uploaded file metadata does not match.' })
      return
    }
    updatedUrl = verification.fileUrl
    updates = {
      ...validated,
      storageKey: body.storageKey,
      url: updatedUrl,
    }
  }
  await mediaModel.updateMediaAsset(params.id, updates)
  if (
    body.storageKey &&
    existing.storage_key &&
    existing.storage_key !== body.storageKey &&
    isValidMediaStorageKey(
      existing.storage_key,
      existing.folder,
      existing.mime_type,
    )
  ) {
    await deleteMediaObject(existing.storage_key).catch(() => {})
  }
  sendJson(res, 200, updatedUrl ? { ok: true, url: updatedUrl } : { ok: true })
}

export async function deleteMediaHandler(req, res, params) {
  if (!req.adminUser) {
    sendJson(res, 401, { error: 'Admin authorization required.' })
    return
  }
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid media ID.' })
    return
  }
  const existing = await mediaModel.getMediaAssetById(params.id)
  if (!existing) {
    sendJson(res, 404, { error: 'Media asset not found.' })
    return
  }
  await mediaModel.deleteMediaAsset(params.id)
  if (
    existing.storage_key &&
    isValidMediaStorageKey(
      existing.storage_key,
      existing.folder,
      existing.mime_type,
    )
  ) {
    await deleteMediaObject(existing.storage_key).catch(() => {})
  }
  await logAudit('DELETE_MEDIA', 'media_assets', params.id, existing.file_name || params.id, req)
  sendJson(res, 200, { ok: true })
}
