import {
  getPublicArticleBySlug,
  getPublicLabBySlug,
  getPublicPortfolioData,
  getPublicProjectBySlug,
} from '../models/portfolio.model.mjs'
import { sendJson } from '../utils/http.mjs'

export async function getPublicPortfolio(_req, res) {
  const data = await getPublicPortfolioData()
  sendJson(res, 200, data)
}

export async function getPublicProjectDetail(_req, res, params) {
  const project = await getPublicProjectBySlug(params.slug)
  if (!project) {
    sendJson(res, 404, { error: 'Project not found.' })
    return
  }
  sendJson(res, 200, { project })
}

export async function getPublicLabDetail(_req, res, params) {
  const lab = await getPublicLabBySlug(params.slug)
  if (!lab) {
    sendJson(res, 404, { error: 'Lab not found.' })
    return
  }
  sendJson(res, 200, { lab })
}

export async function getPublicArticleDetail(_req, res, params) {
  const article = await getPublicArticleBySlug(params.slug)
  if (!article) {
    sendJson(res, 404, { error: 'Article not found.' })
    return
  }
  sendJson(res, 200, { article })
}
