import { logAudit } from '../config/db.mjs'
import * as labsModel from '../models/labs.model.mjs'
import { isUuid, readJsonBody, sendJson } from '../utils/http.mjs'

export async function createLabHandler(req, res) {
  const body = await readJsonBody(req)
  if (!body.title || !body.slug) {
    sendJson(res, 400, { error: 'Lab title and slug are required.' })
    return
  }
  const created = await labsModel.createLab(body)
  await logAudit('CREATE_LAB', 'labs', created.id, body.title, req)
  sendJson(res, 201, created)
}

export async function updateLabHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid lab ID.' })
    return
  }
  const body = await readJsonBody(req)
  await labsModel.updateLab(params.id, body)
  await logAudit('UPDATE_LAB', 'labs', params.id, body.title || params.id, req)
  sendJson(res, 200, { ok: true })
}

export async function deleteLabHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid lab ID.' })
    return
  }
  await labsModel.softDeleteLab(params.id)
  await logAudit('DELETE_LAB', 'labs', params.id, params.id, req)
  sendJson(res, 200, { ok: true })
}
