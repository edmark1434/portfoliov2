import { logAudit } from '../config/db.mjs'
import * as educationModel from '../models/education.model.mjs'
import { isUuid, readJsonBody, sendJson } from '../utils/http.mjs'

export async function createEducationHandler(req, res) {
  const body = await readJsonBody(req)
  if (!body.institution) {
    sendJson(res, 400, { error: 'Institution name is required.' })
    return
  }
  const created = await educationModel.createEducation(body)
  await logAudit('CREATE_EDUCATION', 'education', created.id, body.institution, req)
  sendJson(res, 201, created)
}

export async function updateEducationHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid education ID.' })
    return
  }
  const body = await readJsonBody(req)
  await educationModel.updateEducation(params.id, body)
  await logAudit('UPDATE_EDUCATION', 'education', params.id, body.institution || params.id, req)
  sendJson(res, 200, { ok: true })
}

export async function deleteEducationHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid education ID.' })
    return
  }
  await educationModel.deleteEducation(params.id)
  await logAudit('DELETE_EDUCATION', 'education', params.id, params.id, req)
  sendJson(res, 200, { ok: true })
}
