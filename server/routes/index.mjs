import { getAdminBootstrap } from '../controllers/admin.controller.mjs'
import {
  changePasswordHandler,
  loginHandler,
  logoutHandler,
  revokeOtherSessionsHandler,
  securityOverviewHandler,
  sessionHandler,
  updateAccountHandler,
} from '../controllers/auth.controller.mjs'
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
  getMediaFileHandler,
  getProfilePhotoHandler,
  getProfileResumeHandler,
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

function compileRoute(method, pattern, handler, options = {}) {
  const paramNames = []
  const regexSource = pattern.replace(/:([a-zA-Z0-9_]+)/g, (_m, name) => {
    paramNames.push(name)
    return '([^/]+)'
  })
  return {
    method,
    pattern,
    regex: new RegExp(`^${regexSource}$`),
    paramNames,
    handler,
    auth: options.auth || 'public',
  }
}

export const routes = [
  // Health & Public Portfolio
  compileRoute('GET', '/api/health', getHealth),
  compileRoute('GET', '/api/portfolio', getPublicPortfolio),
  compileRoute('GET', '/api/portfolio/projects/:slug', getPublicProjectDetail),
  compileRoute('GET', '/api/portfolio/labs/:slug', getPublicLabDetail),
  compileRoute('GET', '/api/portfolio/articles/:slug', getPublicArticleDetail),

  // Admin Authentication (public endpoints) & Protected Admin Security / Bootstrap
  compileRoute('POST', '/api/admin/auth/login', loginHandler),
  compileRoute('GET', '/api/admin/auth/session', sessionHandler),
  compileRoute('POST', '/api/admin/auth/logout', logoutHandler),
  compileRoute('GET', '/api/admin/security/overview', securityOverviewHandler, {
    auth: 'admin',
  }),
  compileRoute(
    'POST',
    '/api/admin/auth/change-password',
    changePasswordHandler,
    { auth: 'admin' },
  ),
  compileRoute(
    'POST',
    '/api/admin/auth/update-account',
    updateAccountHandler,
    { auth: 'admin' },
  ),
  compileRoute(
    'POST',
    '/api/admin/auth/revoke-other-sessions',
    revokeOtherSessionsHandler,
    { auth: 'admin' },
  ),
  compileRoute('GET', '/api/admin/bootstrap', getAdminBootstrap, {
    auth: 'admin',
  }),

  // Projects
  compileRoute('POST', '/api/projects', createProjectHandler, { auth: 'admin' }),
  compileRoute('PATCH', '/api/projects/:id', updateProjectHandler, {
    auth: 'admin',
  }),
  compileRoute('DELETE', '/api/projects/:id', deleteProjectHandler, {
    auth: 'admin',
  }),

  // Experiences
  compileRoute('POST', '/api/experiences', createExperienceHandler, {
    auth: 'admin',
  }),
  compileRoute('PATCH', '/api/experiences/:id', updateExperienceHandler, {
    auth: 'admin',
  }),
  compileRoute('DELETE', '/api/experiences/:id', deleteExperienceHandler, {
    auth: 'admin',
  }),

  // Education
  compileRoute('POST', '/api/education', createEducationHandler, {
    auth: 'admin',
  }),
  compileRoute('PATCH', '/api/education/:id', updateEducationHandler, {
    auth: 'admin',
  }),
  compileRoute('DELETE', '/api/education/:id', deleteEducationHandler, {
    auth: 'admin',
  }),

  // Skills
  compileRoute('POST', '/api/skills', createSkillHandler, { auth: 'admin' }),
  compileRoute('PATCH', '/api/skills/:id', updateSkillHandler, {
    auth: 'admin',
  }),
  compileRoute('DELETE', '/api/skills/:id', deleteSkillHandler, {
    auth: 'admin',
  }),

  // Labs
  compileRoute('POST', '/api/labs', createLabHandler, { auth: 'admin' }),
  compileRoute('PATCH', '/api/labs/:id', updateLabHandler, { auth: 'admin' }),
  compileRoute('DELETE', '/api/labs/:id', deleteLabHandler, { auth: 'admin' }),

  // Articles
  compileRoute('POST', '/api/articles', createArticleHandler, { auth: 'admin' }),
  compileRoute('PATCH', '/api/articles/:id', updateArticleHandler, {
    auth: 'admin',
  }),
  compileRoute('DELETE', '/api/articles/:id', deleteArticleHandler, {
    auth: 'admin',
  }),

  // Certificates
  compileRoute('GET', '/api/certificates', listPublicCertificatesHandler),
  compileRoute('POST', '/api/certificates', createCertificateHandler, {
    auth: 'admin',
  }),
  compileRoute('PATCH', '/api/certificates/:id', updateCertificateHandler, {
    auth: 'admin',
  }),
  compileRoute('DELETE', '/api/certificates/:id', deleteCertificateHandler, {
    auth: 'admin',
  }),

  // Media
  compileRoute('GET', '/api/profile/photo/:id', getProfilePhotoHandler),
  compileRoute('GET', '/api/profile/resume/:id', getProfileResumeHandler),
  compileRoute('GET', '/api/media/:id', getMediaFileHandler),
  compileRoute('POST', '/api/media/upload-url', createMediaUploadUrlHandler, {
    auth: 'admin',
  }),
  compileRoute('POST', '/api/media', createMediaHandler, { auth: 'admin' }),
  compileRoute('PATCH', '/api/media/:id', updateMediaHandler, {
    auth: 'admin',
  }),
  compileRoute('DELETE', '/api/media/:id', deleteMediaHandler, {
    auth: 'admin',
  }),

  // Messages
  compileRoute('POST', '/api/messages', createMessageHandler),
  compileRoute('PATCH', '/api/messages/:id', updateMessageHandler, {
    auth: 'admin',
  }),
  compileRoute('DELETE', '/api/messages/:id', deleteMessageHandler, {
    auth: 'admin',
  }),

  // Profile & Website Settings
  compileRoute('PUT', '/api/profile', updateProfileHandler, { auth: 'admin' }),
  compileRoute('PUT', '/api/settings', updateSettingsHandler, {
    auth: 'admin',
  }),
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
    return { handler: route.handler, params, auth: route.auth }
  }
  return null
}
