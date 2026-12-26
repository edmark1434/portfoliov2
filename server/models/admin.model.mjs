import { pool } from '../config/db.mjs'
import { listCertificates } from './certificates.model.mjs'
import {
  DB_TO_UI_EMPLOYMENT,
  DB_TO_UI_LAB_CATEGORY,
  DB_TO_UI_PROJECT_CATEGORY,
  DB_TO_UI_SKILL_LEVEL,
  formatDateTimeShort,
  formatDateYmd,
  toUiStatus,
} from '../utils/mappers.mjs'

export async function getBootstrapData() {
  const [
    projectsRes,
    experiencesRes,
    educationRes,
    skillsRes,
    labsRes,
    articlesRes,
    mediaRes,
    messagesRes,
    auditRes,
    profileRes,
    socialRes,
    settingsRes,
    skillProjectsRes,
    skillLabsRes,
    projectSkillsRes,
    projectImagesRes,
    labImagesRes,
    articleTagsRes,
  ] = await Promise.all([
    pool.query(
      `SELECT p.*, m.file_url AS cover_url, am.file_url AS arch_url
       FROM projects p
       LEFT JOIN media_assets m ON m.id = p.cover_media_id
       LEFT JOIN media_assets am ON am.id = p.architecture_media_id
       WHERE p.deleted_at IS NULL
       ORDER BY p.display_order ASC, p.created_at DESC`,
    ),
    pool.query(
      `SELECT e.*, m.file_url AS logo_url
       FROM experiences e
       LEFT JOIN media_assets m ON m.id = e.company_media_id
       ORDER BY e.display_order ASC, e.start_date DESC`,
    ),
    pool.query(
      `SELECT ed.*, m.file_url AS logo_url
       FROM education ed
       LEFT JOIN media_assets m ON m.id = ed.institution_media_id
       ORDER BY ed.display_order ASC, ed.start_date DESC`,
    ),
    pool.query(
      `SELECT s.*, m.file_url AS icon_url
       FROM skills s
       LEFT JOIN media_assets m ON m.id = s.icon_media_id
       ORDER BY s.display_order ASC, s.name ASC`,
    ),
    pool.query(
      `SELECT l.*, m.file_url AS arch_url
       FROM labs l
       LEFT JOIN media_assets m ON m.id = l.architecture_media_id
       WHERE l.deleted_at IS NULL
       ORDER BY l.display_order ASC, l.created_at DESC`,
    ),
    pool.query(
      `SELECT a.*, m.file_url AS cover_url
       FROM articles a
       LEFT JOIN media_assets m ON m.id = a.cover_media_id
       WHERE a.deleted_at IS NULL
       ORDER BY a.published_at DESC NULLS LAST, a.created_at DESC`,
    ),
    pool.query(`SELECT * FROM media_assets ORDER BY created_at DESC`),
    pool.query(`SELECT * FROM contact_messages ORDER BY created_at DESC`),
    pool.query(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 12`),
    pool.query(
      `SELECT pr.*, rm.file_name AS resume_name, rm.file_url AS resume_url
       FROM profile pr
       LEFT JOIN media_assets rm ON rm.id = pr.resume_media_id
       ORDER BY pr.updated_at DESC
       LIMIT 1`,
    ),
    pool.query(`SELECT * FROM social_links ORDER BY display_order ASC`),
    pool.query(`SELECT * FROM website_settings`),
    pool
      .query(
        `SELECT ps.skill_id, p.id AS project_id, p.slug AS project_slug
         FROM project_skills ps
         INNER JOIN projects p ON p.id = ps.project_id`,
      )
      .catch(() => ({ rows: [] })),
    pool
      .query(
        `SELECT ls.skill_id, l.id AS lab_id, l.slug AS lab_slug
         FROM lab_skills ls
         INNER JOIN labs l ON l.id = ls.lab_id`,
      )
      .catch(() => ({ rows: [] })),
    pool
      .query(
        `SELECT ps.project_id, s.name AS skill_name
         FROM project_skills ps
         INNER JOIN skills s ON s.id = ps.skill_id`,
      )
      .catch(() => ({ rows: [] })),
    pool
      .query(
        `SELECT pi.project_id, m.file_url
         FROM project_images pi
         INNER JOIN media_assets m ON m.id = pi.media_id
         ORDER BY pi.display_order ASC, pi.created_at ASC`,
      )
      .catch(() => ({ rows: [] })),
    pool
      .query(
        `SELECT li.lab_id, m.file_url
         FROM lab_images li
         INNER JOIN media_assets m ON m.id = li.media_id
         ORDER BY li.display_order ASC`,
      )
      .catch(() => ({ rows: [] })),
    pool
      .query(
        `SELECT at.article_id, t.name AS tag_name
         FROM article_tags at
         INNER JOIN tags t ON t.id = at.tag_id`,
      )
      .catch(() => ({ rows: [] })),
  ])

  const projectTechnologiesMap = new Map()
  for (const row of projectSkillsRes.rows) {
    const list = projectTechnologiesMap.get(row.project_id) || []
    list.push(row.skill_name)
    projectTechnologiesMap.set(row.project_id, list)
  }

  const projectGalleryMap = new Map()
  for (const row of projectImagesRes.rows) {
    const list = projectGalleryMap.get(row.project_id) || []
    if (row.file_url) list.push(row.file_url)
    projectGalleryMap.set(row.project_id, list)
  }

  const labScreenshotsMap = new Map()
  for (const row of labImagesRes.rows) {
    const list = labScreenshotsMap.get(row.lab_id) || []
    if (row.file_url) list.push(row.file_url)
    labScreenshotsMap.set(row.lab_id, list)
  }

  const articleTagsMap = new Map()
  for (const row of articleTagsRes.rows) {
    const list = articleTagsMap.get(row.article_id) || []
    list.push(row.tag_name)
    articleTagsMap.set(row.article_id, list)
  }

  const labRelatedSkillsMap = new Map()
  for (const row of skillLabsRes.rows) {
    const list = labRelatedSkillsMap.get(row.lab_id) || []
    list.push(row.skill_id)
    labRelatedSkillsMap.set(row.lab_id, list)
  }

  const projects = projectsRes.rows.map((r) => {
    const detailContent =
      r.detail_content && typeof r.detail_content === 'object'
        ? r.detail_content
        : {}
    const challengesText = String(r.challenges || '').trim()
    const lessonsText = String(r.lessons_learned || '').trim()
    const challengesAndLessons =
      challengesText && lessonsText && !challengesText.includes(lessonsText)
        ? `${challengesText}\n\n${lessonsText}`
        : challengesText || lessonsText
    const technologies =
      Array.isArray(detailContent.technologies) &&
      detailContent.technologies.length > 0
        ? detailContent.technologies
        : projectTechnologiesMap.get(r.id) || []
    return {
      id: r.id,
      title: r.title,
      slug: r.slug,
      shortDescription: r.short_description,
      fullDescription: r.overview || '',
      problem: r.problem_statement || '',
      solution: r.solution_description || '',
      role: r.my_role || '',
      responsibilities: r.responsibilities
        ? r.responsibilities.split(/\r?\n|,\s*/).filter(Boolean)
        : [],
      technologies,
      coverImage: r.cover_url || '/art/project-one.svg',
      gallery: projectGalleryMap.get(r.id) || [],
      demoUrl: r.live_url || '',
      repoUrl: r.repository_url || '',
      challengesAndLessons,
      architectureNotes: r.architecture_description || '',
      architectureImage: r.arch_url || '',
      detailContent,
      status: toUiStatus(r.status),
      featured: Boolean(r.is_featured),
      category: DB_TO_UI_PROJECT_CATEGORY[r.category] || 'Web',
      displayOrder: r.display_order ?? 0,
      visibility: r.status === 'published' ? 'Public' : 'Private',
      updatedAt: formatDateYmd(r.updated_at),
    }
  })

  const experiences = experiencesRes.rows.map((r) => ({
    id: r.id,
    position: r.position_title,
    organization: r.organization_name,
    employmentType: DB_TO_UI_EMPLOYMENT[r.employment_type] || 'Internship',
    location: r.location || '',
    startDate: formatDateYmd(r.start_date).slice(0, 4),
    endDate: formatDateYmd(r.end_date).slice(0, 4),
    currentlyWorking: Boolean(r.is_current),
    description: r.description || '',
    responsibilities: r.responsibilities
      ? r.responsibilities.split(/;\s*|\r?\n/).filter(Boolean)
      : [],
    achievements: r.achievements
      ? r.achievements.split(/;\s*|\r?\n/).filter(Boolean)
      : [],
    technologies: [],
    companyLogo: r.logo_url || '',
    displayOrder: r.display_order ?? 0,
    status: toUiStatus(r.status),
    updatedAt: formatDateYmd(r.updated_at),
  }))

  const education = educationRes.rows.map((r) => ({
    id: r.id,
    institution: r.institution_name,
    degree: [r.degree, r.program].filter(Boolean).join(' in '),
    location: r.location || '',
    startDate: formatDateYmd(r.start_date).slice(0, 4),
    endDate: formatDateYmd(r.end_date).slice(0, 4),
    currentlyEnrolled: Boolean(r.is_current),
    description: r.description || '',
    achievements: r.achievements
      ? r.achievements.split(/\r?\n|;\s*/).filter(Boolean)
      : [],
    schoolLogo: r.logo_url || '',
    displayOrder: r.display_order ?? 0,
    status: toUiStatus(r.status),
    updatedAt: formatDateYmd(r.updated_at),
  }))

  const skillProjectsMap = new Map()
  for (const row of skillProjectsRes.rows) {
    const list = skillProjectsMap.get(row.skill_id) || []
    list.push(row.project_id)
    skillProjectsMap.set(row.skill_id, list)
  }

  const skillLabsMap = new Map()
  for (const row of skillLabsRes.rows) {
    const list = skillLabsMap.get(row.skill_id) || []
    list.push(row.lab_id)
    skillLabsMap.set(row.skill_id, list)
  }

  const skills = skillsRes.rows.map((r) => {
    const relatedProjectIds = skillProjectsMap.get(r.id) || []
    const relatedLabIds = skillLabsMap.get(r.id) || []
    return {
      id: r.id,
      name: r.name,
      category: r.category,
      icon: r.icon_url || '',
      level: DB_TO_UI_SKILL_LEVEL[r.experience_level] || 'Hands-on Practice',
      description: r.description || '',
      relatedProjectId: relatedProjectIds[0] || '',
      relatedProjectIds,
      relatedLabId: relatedLabIds[0] || '',
      relatedLabIds,
      displayOrder: r.display_order ?? 0,
      visible: Boolean(r.is_visible),
      updatedAt: formatDateYmd(r.updated_at),
    }
  })

  const labs = labsRes.rows.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    category: DB_TO_UI_LAB_CATEGORY[r.category] || 'Networking',
    objective: r.objective,
    environment: r.environment_description || '',
    operatingSystems: r.operating_systems
      ? r.operating_systems.split(/,\s*/).filter(Boolean)
      : [],
    tools: r.tools ? r.tools.split(/,\s*/).filter(Boolean) : [],
    difficulty: r.difficulty
      ? r.difficulty.charAt(0).toUpperCase() + r.difficulty.slice(1)
      : '',
    diagramNotes: r.architecture_description || '',
    diagramImage: r.arch_url || '',
    procedure: r.procedure ? r.procedure.split(/\r?\n/).filter(Boolean) : [],
    configSnippet: r.configuration || '',
    screenshots: labScreenshotsMap.get(r.id) || [],
    testingAndResults: [r.testing_method, r.results].filter(Boolean).join('\n'),
    troubleshootingNotes: r.troubleshooting_notes || '',
    lessonsLearned: r.lessons_learned
      ? r.lessons_learned.split(/\r?\n/).filter(Boolean)
      : [],
    relatedSkillIds: labRelatedSkillsMap.get(r.id) || [],
    visibility: r.status === 'published' ? 'Public' : 'Private',
    status: toUiStatus(r.status),
    updatedAt: formatDateYmd(r.updated_at),
  }))

  const articles = articlesRes.rows.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    excerpt: r.excerpt || '',
    coverImage: r.cover_url || '/art/project-one.svg',
    content: r.content,
    category: r.category || 'Development',
    tags: articleTagsMap.get(r.id) || [],
    status: toUiStatus(r.status),
    publishDate: formatDateYmd(r.published_at || r.created_at),
    seoTitle: r.seo_title || '',
    seoDescription: r.seo_description || '',
    updatedAt: formatDateYmd(r.updated_at),
  }))

  const media = mediaRes.rows.map((r) => ({
    id: r.id,
    fileName: r.file_name,
    url: r.file_url || r.storage_key,
    folder: r.folder
      ? r.folder.charAt(0).toUpperCase() + r.folder.slice(1).toLowerCase()
      : 'Projects',
    fileType: r.mime_type.includes('pdf')
      ? 'PDF'
      : r.mime_type.includes('svg')
        ? 'SVG'
        : r.mime_type.includes('png')
          ? 'PNG'
          : r.mime_type.includes('jpeg')
            ? 'JPEG'
            : r.mime_type.includes('webp')
              ? 'WebP'
              : r.mime_type.includes('gif')
                ? 'GIF'
                : 'Image',
    sizeBytes: Number(r.file_size) || 0,
    dimensions: r.width && r.height ? `${r.width} × ${r.height}` : 'Unknown',
    uploadedAt: formatDateYmd(r.created_at),
  }))

  const messages = messagesRes.rows.map((r) => ({
    id: r.id,
    name: r.sender_name,
    email: r.sender_email,
    subject: r.subject || '(No subject)',
    body: r.message_body,
    receivedAt: formatDateTimeShort(r.created_at),
    read: r.status === 'read' || Boolean(r.read_at),
    archived: r.status === 'archived',
    spam: r.status === 'spam',
  }))

  const activity = auditRes.rows.map((r) => ({
    id: r.id,
    action: r.action,
    target: r.description || r.entity_type || 'System',
    timestamp: formatDateTimeShort(r.created_at),
  }))

  const profileRow = profileRes.rows[0]
  const githubRow = socialRes.rows.find(
    (s) => s.platform.toLowerCase() === 'github',
  )
  const linkedinRow = socialRes.rows.find(
    (s) => s.platform.toLowerCase() === 'linkedin',
  )
  const otherLinks = socialRes.rows
    .filter(
      (s) =>
        !['github', 'linkedin', 'email'].includes(s.platform.toLowerCase()),
    )
    .map((s) => ({ label: s.label || s.platform, url: s.url }))

  const profile = profileRow
    ? {
        fullName: profileRow.full_name,
        professionalTitle: profileRow.professional_title || '',
        headline: profileRow.short_bio || '',
        shortIntroduction: profileRow.short_bio || '',
        aboutMe: profileRow.about_content || '',
        email: profileRow.email || '',
        location: profileRow.location || '',
        availability: profileRow.availability_text || '',
        photoUrl: profileRow.profile_media_id
          ? `/api/profile/photo/${profileRow.profile_media_id}`
          : '/art/portrait-placeholder.svg',
        photoMediaId: profileRow.profile_media_id || '',
        githubUrl: githubRow?.url || '',
        linkedinUrl: linkedinRow?.url || '',
        otherLinks,
        resumeMediaId: profileRow.resume_media_id || '',
        resumeFileName: profileRow.resume_name || '',
        resumeFileUrl: profileRow.resume_media_id
          ? `/api/profile/resume/${profileRow.resume_media_id}`
          : profileRow.resume_url || '',
      }
    : null

  const settingsMap = Object.fromEntries(
    settingsRes.rows.map((r) => [r.setting_key, r.setting_value]),
  )

  const certificates = await listCertificates({ publishedOnly: false }).catch(
    () => [],
  )

  return {
    projects,
    experiences,
    education,
    skills,
    labs,
    articles,
    certificates,
    media,
    messages,
    activity,
    profile,
    settingsMap,
  }
}
