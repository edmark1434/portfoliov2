import { getAdminBootstrap } from '../controllers/admin.controller.mjs'
import {
  getPublicArticleDetail,
  getPublicLabDetail,
  getPublicPortfolio,
  getPublicProjectDetail,
} from '../controllers/portfolio.controller.mjs'
import {
  createArticleHandler,
  deleteArticleHandler,
  updateArticleHandler,
} from '../controllers/articles.controller.mjs'
import {
  createCertificateHandler,
  deleteCertificateHandler,
  listPublicCertificatesHandler,
  updateCertificateHandler,
} from '../controllers/certificates.controller.mjs'
import {
  updateProfileHandler,
  updateSettingsHandler,
} from '../controllers/config.controller.mjs'
import {
  createEducationHandler,
  deleteEducationHandler,
  updateEducationHandler,
} from '../controllers/education.controller.mjs'
import {
  createExperienceHandler,
  deleteExperienceHandler,
  updateExperienceHandler,
} from '../controllers/experiences.controller.mjs'
import { getHealth } from '../controllers/health.controller.mjs'
import {
  createLabHandler,
  deleteLabHandler,
  updateLabHandler,
} from '../controllers/labs.controller.mjs'
import {
  createMediaHandler,
  createMediaUploadUrlHandler,
  deleteMediaHandler,
  getProfilePhotoHandler,
  updateMediaHandler,
} from '../controllers/media.controller.mjs'
import {
  createMessageHandler,
  deleteMessageHandler,
  updateMessageHandler,
} from '../controllers/messages.controller.mjs'
import {
  createProjectHandler,
  deleteProjectHandler,
  updateProjectHandler,
} from '../controllers/projects.controller.mjs'
import {
  createSkillHandler,
  deleteSkillHandler,
  updateSkillHandler,
} from '../controllers/skills.controller.mjs'

function compileRoute(method, pattern, handler) {
  const paramNames = []
  const regexSource = pattern.replace(/:([a-zA-Z0-9_]+)/g, (_m, name) => {
    paramNames.push(name)
    return '([^/]+)'
  })
  return {
    method,
    regex: new RegExp(`^${regexSource}$`),
    paramNames,
    handler,
  }
}

export const routes = [
  // Health, Public Portfolio & Admin Bootstrap
  compileRoute('GET', '/api/health', getHealth),
  compileRoute('GET', '/api/portfolio', getPublicPortfolio),
  compileRoute('GET', '/api/portfolio/projects/:slug', getPublicProjectDetail),
  compileRoute('GET', '/api/portfolio/labs/:slug', getPublicLabDetail),
  compileRoute('GET', '/api/portfolio/articles/:slug', getPublicArticleDetail),
  compileRoute('GET', '/api/admin/bootstrap', getAdminBootstrap),

  // Projects
  compileRoute('POST', '/api/projects', createProjectHandler),
  compileRoute('PATCH', '/api/projects/:id', updateProjectHandler),
  compileRoute('DELETE', '/api/projects/:id', deleteProjectHandler),

  // Experiences
  compileRoute('POST', '/api/experiences', createExperienceHandler),
  compileRoute('PATCH', '/api/experiences/:id', updateExperienceHandler),
  compileRoute('DELETE', '/api/experiences/:id', deleteExperienceHandler),

  // Education
  compileRoute('POST', '/api/education', createEducationHandler),
  compileRoute('PATCH', '/api/education/:id', updateEducationHandler),
  compileRoute('DELETE', '/api/education/:id', deleteEducationHandler),

  // Skills
  compileRoute('POST', '/api/skills', createSkillHandler),
  compileRoute('PATCH', '/api/skills/:id', updateSkillHandler),
  compileRoute('DELETE', '/api/skills/:id', deleteSkillHandler),

  // Labs
  compileRoute('POST', '/api/labs', createLabHandler),
  compileRoute('PATCH', '/api/labs/:id', updateLabHandler),
  compileRoute('DELETE', '/api/labs/:id', deleteLabHandler),

  // Articles
  compileRoute('POST', '/api/articles', createArticleHandler),
  compileRoute('PATCH', '/api/articles/:id', updateArticleHandler),
  compileRoute('DELETE', '/api/articles/:id', deleteArticleHandler),

  // Certificates
  compileRoute('GET', '/api/certificates', listPublicCertificatesHandler),
  compileRoute('POST', '/api/certificates', createCertificateHandler),
  compileRoute('PATCH', '/api/certificates/:id', updateCertificateHandler),
  compileRoute('DELETE', '/api/certificates/:id', deleteCertificateHandler),

  // Media
  compileRoute('GET', '/api/profile/photo/:id', getProfilePhotoHandler),
  compileRoute('POST', '/api/media/upload-url', createMediaUploadUrlHandler),
  compileRoute('POST', '/api/media', createMediaHandler),
  compileRoute('PATCH', '/api/media/:id', updateMediaHandler),
  compileRoute('DELETE', '/api/media/:id', deleteMediaHandler),

  // Messages
  compileRoute('POST', '/api/messages', createMessageHandler),
  compileRoute('PATCH', '/api/messages/:id', updateMessageHandler),
  compileRoute('DELETE', '/api/messages/:id', deleteMessageHandler),

  // Profile & Website Settings
  compileRoute('PUT', '/api/profile', updateProfileHandler),
  compileRoute('PUT', '/api/settings', updateSettingsHandler),
]

export function matchRoute(method, pathname) {
  for (const route of routes) {
    if (route.method !== method) continue
    const match = pathname.match(route.regex)
    if (!match) continue
    const params = {}
    route.paramNames.forEach((name, idx) => {
      params[name] = decodeURIComponent(match[idx + 1])
    })
    return { handler: route.handler, params }
  }
  return null
}
