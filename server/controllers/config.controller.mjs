import { logAudit } from '../config/db.mjs'
import * as configModel from '../models/config.model.mjs'
import { readJsonBody, sendJson } from '../utils/http.mjs'

export async function updateProfileHandler(req, res) {
  const body = await readJsonBody(req)
  if (!body.fullName) {
    sendJson(res, 400, { error: 'Full name is required.' })
    return
  }
  const profileId = await configModel.upsertProfileAndSocials(body)
  await logAudit('UPDATE_PROFILE', 'profile', profileId, body.fullName, req)
  sendJson(res, 200, { ok: true })
}

export async function updateSettingsHandler(req, res) {
  const body = await readJsonBody(req)
  await configModel.upsertWebsiteSettings(body)
  await logAudit(
    'UPDATE_SETTINGS',
    'website_settings',
    null,
    'Updated website settings',
    req,
  )
  sendJson(res, 200, { ok: true })
}
