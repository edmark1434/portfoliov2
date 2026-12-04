import { logAudit } from '../config/db.mjs'
import * as projectsModel from '../models/projects.model.mjs'
import { isUuid, readJsonBody, sendJson } from '../utils/http.mjs'

export async function createProjectHandler(req, res) {
  const body = await readJsonBody(req)
  if (!body.title || !body.slug) {
    sendJson(res, 400, { error: 'Project title and slug are required.' })
    return
  }
  const created = await projectsModel.createProject(body)
  await logAudit('CREATE_PROJECT', 'projects', created.id, body.title, req)
  sendJson(res, 201, created)
}

export async function updateProjectHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid project ID.' })
    return
  }
  const body = await readJsonBody(req)
  await projectsModel.updateProject(params.id, body)
  await logAudit('UPDATE_PROJECT', 'projects', params.id, body.title || params.id, req)
  sendJson(res, 200, { ok: true })
}

export async function deleteProjectHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid project ID.' })
    return
  }
  await projectsModel.softDeleteProject(params.id)
  await logAudit('DELETE_PROJECT', 'projects', params.id, params.id, req)
  sendJson(res, 200, { ok: true })
}
