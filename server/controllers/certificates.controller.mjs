import { logAudit } from '../config/db.mjs'
import * as certificatesModel from '../models/certificates.model.mjs'
import {
  isAdminAuthorized,
  validateCertificatePayload,
} from '../utils/certificate-validation.mjs'
import { isUuid, readJsonBody, sendJson } from '../utils/http.mjs'

export async function listPublicCertificatesHandler(_req, res) {
  const certificates = await certificatesModel.listCertificates({
    publishedOnly: true,
  })
  sendJson(res, 200, { certificates })
}

export async function createCertificateHandler(req, res) {
  if (!isAdminAuthorized(req)) {
    sendJson(res, 401, { error: 'Admin authorization required.' })
    return
  }

  const body = await readJsonBody(req)
  const validation = validateCertificatePayload(body, { partial: false })
  if (!validation.valid) {
    sendJson(res, 400, { error: validation.errors.join(' ') })
    return
  }

  const created = await certificatesModel.createCertificate(body)
  await logAudit(
    'CREATE_CERTIFICATE',
    'certificate',
    created.id,
    body.title,
    req,
  )
  sendJson(res, 201, created)
}

export async function updateCertificateHandler(req, res, params) {
  if (!isAdminAuthorized(req)) {
    sendJson(res, 401, { error: 'Admin authorization required.' })
    return
  }
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid certificate ID.' })
    return
  }

  const body = await readJsonBody(req)
  const validation = validateCertificatePayload(body, { partial: true })
  if (!validation.valid) {
    sendJson(res, 400, { error: validation.errors.join(' ') })
    return
  }

  await certificatesModel.updateCertificate(params.id, body)
  await logAudit(
    'UPDATE_CERTIFICATE',
    'certificate',
    params.id,
    body.title || params.id,
    req,
  )
  sendJson(res, 200, { ok: true })
}

export async function deleteCertificateHandler(req, res, params) {
  if (!isAdminAuthorized(req)) {
    sendJson(res, 401, { error: 'Admin authorization required.' })
    return
  }
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid certificate ID.' })
    return
  }

  await certificatesModel.deleteCertificate(params.id)
  await logAudit('DELETE_CERTIFICATE', 'certificate', params.id, params.id, req)
  sendJson(res, 200, { ok: true })
}
