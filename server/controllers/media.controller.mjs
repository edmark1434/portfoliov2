import { logAudit } from '../config/db.mjs'
import * as mediaModel from '../models/media.model.mjs'
import {
  isAdminAuthorized,
  validateCertificateMediaUpload,
} from '../utils/certificate-validation.mjs'
import { isUuid, readJsonBody, sendJson } from '../utils/http.mjs'

export async function createMediaHandler(req, res) {
  if (!isAdminAuthorized(req)) {
    sendJson(res, 401, { error: 'Admin authorization required.' })
    return
  }
  const body = await readJsonBody(req)
  if (!body.fileName) {
    sendJson(res, 400, { error: 'File name is required.' })
    return
  }
  if (String(body.folder || '').toLowerCase() === 'certificates') {
    const mimeType =
      body.mimeType ||
      (body.fileType === 'PDF'
        ? 'application/pdf'
        : body.fileType === 'PNG'
          ? 'image/png'
          : body.fileType === 'JPEG'
            ? 'image/jpeg'
            : body.fileType === 'WebP'
              ? 'image/webp'
              : body.fileType === 'SVG'
                ? 'image/svg+xml'
                : 'application/octet-stream')
    const check = validateCertificateMediaUpload({
      fileName: body.fileName,
      mimeType,
      sizeBytes: body.sizeBytes ?? 0,
    })
    if (!check.valid) {
      sendJson(res, 400, { error: check.error })
      return
    }
  }
  const created = await mediaModel.createMediaAsset(body)
  await logAudit('UPLOAD_MEDIA', 'media_assets', created.id, body.fileName, req)
  sendJson(res, 201, created)
}

export async function updateMediaHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid media ID.' })
    return
  }
  const body = await readJsonBody(req)
  await mediaModel.updateMediaAsset(params.id, body)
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
