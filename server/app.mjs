import { requireAdminAuth } from './middleware/auth.middleware.mjs'
import { matchRoute } from './routes/index.mjs'
import { sendJson, sendNoContent } from './utils/http.mjs'

export async function handleRequest(req, res) {
  if (req.method === 'OPTIONS') {
    sendNoContent(res)
    return
  }

  const host = req.headers?.host || 'localhost'
  const url = new URL(req.url || '/', `http://${host}`)
  const matched = matchRoute(req.method || 'GET', url.pathname)

  if (!matched) {
    sendJson(res, 404, { error: 'Not found' })
    return
  }

  try {
    if (matched.auth === 'admin') {
      const auth = await requireAdminAuth(req, res)
      if (!auth) return
    }

    await matched.handler(req, res, matched.params)
  } catch (error) {
    console.error(`[API] ${req.method} ${url.pathname} failed:`, error)
    sendJson(res, 500, {
      error: error instanceof Error ? error.message : 'Internal server error',
    })
  }
}
