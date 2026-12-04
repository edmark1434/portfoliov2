import { logAudit } from '../config/db.mjs'
import * as experiencesModel from '../models/experiences.model.mjs'
import { isUuid, readJsonBody, sendJson } from '../utils/http.mjs'

export async function createExperienceHandler(req, res) {
  const body = await readJsonBody(req)
  if (!body.position || !body.organization) {
    sendJson(res, 400, { error: 'Position and organization are required.' })
    return
  }
  const created = await experiencesModel.createExperience(body)
  await logAudit('CREATE_EXPERIENCE', 'experiences', created.id, body.position, req)
  sendJson(res, 201, created)
}

export async function updateExperienceHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid experience ID.' })
    return
  }
  const body = await readJsonBody(req)
  await experiencesModel.updateExperience(params.id, body)
  await logAudit('UPDATE_EXPERIENCE', 'experiences', params.id, body.position || params.id, req)
  sendJson(res, 200, { ok: true })
}

export async function deleteExperienceHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid experience ID.' })
    return
  }
  await experiencesModel.deleteExperience(params.id)
  await logAudit('DELETE_EXPERIENCE', 'experiences', params.id, params.id, req)
  sendJson(res, 200, { ok: true })
}
