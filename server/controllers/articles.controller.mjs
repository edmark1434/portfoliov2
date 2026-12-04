import { logAudit } from '../config/db.mjs'
import * as articlesModel from '../models/articles.model.mjs'
import { isUuid, readJsonBody, sendJson } from '../utils/http.mjs'

export async function createArticleHandler(req, res) {
  const body = await readJsonBody(req)
  if (!body.title || !body.slug) {
    sendJson(res, 400, { error: 'Article title and slug are required.' })
    return
  }
  const created = await articlesModel.createArticle(body)
  await logAudit('PUBLISH_ARTICLE', 'articles', created.id, body.title, req)
  sendJson(res, 201, created)
}

export async function updateArticleHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid article ID.' })
    return
  }
  const body = await readJsonBody(req)
  await articlesModel.updateArticle(params.id, body)
  await logAudit('UPDATE_ARTICLE', 'articles', params.id, body.title || params.id, req)
  sendJson(res, 200, { ok: true })
}

export async function deleteArticleHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid article ID.' })
    return
  }
  await articlesModel.softDeleteArticle(params.id)
  await logAudit('DELETE_ARTICLE', 'articles', params.id, params.id, req)
  sendJson(res, 200, { ok: true })
}
