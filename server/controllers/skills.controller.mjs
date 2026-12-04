import { logAudit } from '../config/db.mjs'
import * as skillsModel from '../models/skills.model.mjs'
import { isUuid, readJsonBody, sendJson } from '../utils/http.mjs'

export async function createSkillHandler(req, res) {
  const body = await readJsonBody(req)
  if (!body.name || !body.category) {
    sendJson(res, 400, { error: 'Skill name and category are required.' })
    return
  }
  const created = await skillsModel.createSkill(body)
  await logAudit('CREATE_SKILL', 'skills', created.id, body.name, req)
  sendJson(res, 201, created)
}

export async function updateSkillHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid skill ID.' })
    return
  }
  const body = await readJsonBody(req)
  await skillsModel.updateSkill(params.id, body)
  await logAudit('UPDATE_SKILL', 'skills', params.id, body.name || params.id, req)
  sendJson(res, 200, { ok: true })
}

export async function deleteSkillHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid skill ID.' })
    return
  }
  await skillsModel.deleteSkill(params.id)
  await logAudit('DELETE_SKILL', 'skills', params.id, params.id, req)
  sendJson(res, 200, { ok: true })
}
