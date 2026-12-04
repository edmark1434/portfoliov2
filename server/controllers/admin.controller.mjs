import { getBootstrapData } from '../models/admin.model.mjs'
import { sendJson } from '../utils/http.mjs'

export async function getAdminBootstrap(_req, res) {
  const data = await getBootstrapData()
  sendJson(res, 200, data)
}
