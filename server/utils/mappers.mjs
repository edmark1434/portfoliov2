export const UI_TO_DB_PROJECT_CATEGORY = {
  Web: 'web_application',
  Backend: 'backend_api',
  Systems: 'infrastructure',
  Networking: 'networking',
  Security: 'security',
}

export const DB_TO_UI_PROJECT_CATEGORY = {
  web_application: 'Web',
  backend_api: 'Backend',
  mobile: 'Web',
  database: 'Backend',
  networking: 'Networking',
  infrastructure: 'Systems',
  security: 'Security',
  other: 'Web',
}

export const UI_TO_DB_LAB_CATEGORY = {
  Networking: 'networking',
  Linux: 'linux',
  Systems: 'sysadmin',
  Security: 'security',
  'Cloud & Infrastructure': 'cloud',
}

export const DB_TO_UI_LAB_CATEGORY = {
  networking: 'Networking',
  linux: 'Linux',
  windows: 'Systems',
  sysadmin: 'Systems',
  cloud: 'Cloud & Infrastructure',
  security: 'Security',
  monitoring: 'Security',
  troubleshooting: 'Systems',
  other: 'Systems',
}

export const UI_TO_DB_SKILL_LEVEL = {
  'Project Experience': 'project_experience',
  'Hands-on Practice': 'hands_on_practice',
  'Learning / Labs': 'learning',
  Familiar: 'familiar',
}

export const DB_TO_UI_SKILL_LEVEL = {
  project_experience: 'Project Experience',
  professional_experience: 'Project Experience',
  hands_on_practice: 'Hands-on Practice',
  learning: 'Learning / Labs',
  familiar: 'Familiar',
}

export const UI_TO_DB_EMPLOYMENT = {
  Internship: 'internship',
  Freelance: 'freelance',
  Project: 'project',
  Volunteer: 'volunteer',
}

export const DB_TO_UI_EMPLOYMENT = {
  internship: 'Internship',
  freelance: 'Freelance',
  project: 'Project',
  volunteer: 'Volunteer',
  full_time: 'Project',
  part_time: 'Project',
  other: 'Project',
}

export function toDbStatus(status) {
  const s = String(status || 'draft').toLowerCase()
  if (s === 'published' || s === 'archived' || s === 'draft') return s
  return 'draft'
}

export function toUiStatus(status) {
  const s = String(status || 'draft').toLowerCase()
  if (s === 'published') return 'Published'
  if (s === 'archived') return 'Archived'
  return 'Draft'
}

export function parseDateOrNull(val) {
  if (!val) return null
  const str = String(val).trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str
  if (/^\d{4}$/.test(str)) return `${str}-01-01`
  const parsed = new Date(str)
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10)
  }
  return null
}

export function formatDateYmd(val) {
  if (!val) return ''
  if (typeof val === 'string') return val.slice(0, 10)
  if (val instanceof Date) return val.toISOString().slice(0, 10)
  return ''
}

export function formatDateTimeShort(val) {
  if (!val) return ''
  const d = val instanceof Date ? val : new Date(val)
  if (Number.isNaN(d.getTime())) return String(val)
  return `${d.toISOString().slice(0, 10)} ${d.toISOString().slice(11, 16)}`
}
