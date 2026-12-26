import { pool } from '../config/db.mjs'
import { listCertificates } from './certificates.model.mjs'
import {
  DB_TO_UI_EMPLOYMENT,
  DB_TO_UI_LAB_CATEGORY,
  DB_TO_UI_PROJECT_CATEGORY,
  DB_TO_UI_SKILL_LEVEL,
  formatDateYmd,
  toUiStatus,
} from '../utils/mappers.mjs'

async function safeQuery(sql, params = []) {
  try {
    return await pool.query(sql, params)
  } catch {
    return { rows: [] }
  }
}

export async function getPublicPortfolioData() {
  const [
    projectsRes,
    projectSkillsRes,
    projectImagesRes,
    experiencesRes,
    experienceSkillsRes,
    educationRes,
    skillsRes,
    labsRes,
    labStepsRes,
    labImagesRes,
    labSkillsRes,
    articlesRes,
    articleTagsRes,
    profileRes,
    socialRes,
    settingsRes,
  ] = await Promise.all([
    pool.query(
      `SELECT p.*, m.file_url AS cover_url, am.file_url AS arch_url
       FROM projects p
       LEFT JOIN media_assets m ON m.id = p.cover_media_id
       LEFT JOIN media_assets am ON am.id = p.architecture_media_id
       WHERE p.deleted_at IS NULL AND p.status = 'published'
       ORDER BY p.display_order ASC, p.created_at DESC`,
    ),
    safeQuery(
      `SELECT ps.project_id, s.id AS skill_id, s.name AS skill_name, p.slug AS project_slug
       FROM project_skills ps
       INNER JOIN skills s ON s.id = ps.skill_id
       INNER JOIN projects p ON p.id = ps.project_id
       WHERE p.deleted_at IS NULL AND p.status = 'published'`,
    ),
    safeQuery(
      `SELECT pi.project_id, pi.caption, m.file_url, m.alt_text
       FROM project_images pi
       INNER JOIN media_assets m ON m.id = pi.media_id
       ORDER BY pi.display_order ASC, pi.created_at ASC`,
    ),
    pool.query(
      `SELECT e.*, m.file_url AS logo_url
       FROM experiences e
       LEFT JOIN media_assets m ON m.id = e.company_media_id
       WHERE e.status = 'published'
       ORDER BY e.display_order ASC, e.start_date DESC`,
    ),
    safeQuery(
      `SELECT es.experience_id, s.name AS skill_name
       FROM experience_skills es
       INNER JOIN skills s ON s.id = es.skill_id`,
    ),
    pool.query(
      `SELECT ed.*, m.file_url AS logo_url
       FROM education ed
       LEFT JOIN media_assets m ON m.id = ed.institution_media_id
       WHERE ed.status = 'published'
       ORDER BY ed.display_order ASC, ed.start_date DESC`,
    ),
    pool.query(
      `SELECT s.*, m.file_url AS icon_url
       FROM skills s
       LEFT JOIN media_assets m ON m.id = s.icon_media_id
       WHERE s.is_visible = true
       ORDER BY s.display_order ASC, s.name ASC`,
    ),
    pool.query(
      `SELECT l.*, m.file_url AS arch_url
       FROM labs l
       LEFT JOIN media_assets m ON m.id = l.architecture_media_id
       WHERE l.deleted_at IS NULL AND l.status = 'published'
       ORDER BY l.display_order ASC, l.created_at DESC`,
    ),
    safeQuery(
      `SELECT ls.lab_id, ls.step_number, ls.title, ls.description, ls.command_text, ls.expected_result
       FROM lab_steps ls
       ORDER BY ls.step_number ASC`,
    ),
    safeQuery(
      `SELECT li.lab_id, li.caption, m.file_url, m.alt_text
       FROM lab_images li
       INNER JOIN media_assets m ON m.id = li.media_id
       ORDER BY li.display_order ASC`,
    ),
    safeQuery(
      `SELECT lsk.lab_id, lsk.skill_id, l.slug AS lab_slug
       FROM lab_skills lsk
       INNER JOIN labs l ON l.id = lsk.lab_id
       WHERE l.deleted_at IS NULL AND l.status = 'published'`,
    ),
    pool.query(
      `SELECT a.*, m.file_url AS cover_url
       FROM articles a
       LEFT JOIN media_assets m ON m.id = a.cover_media_id
       WHERE a.deleted_at IS NULL AND a.status = 'published'
       ORDER BY a.published_at DESC NULLS LAST, a.created_at DESC`,
    ),
    safeQuery(
      `SELECT at.article_id, t.name AS tag_name
       FROM article_tags at
       INNER JOIN tags t ON t.id = at.tag_id`,
    ),
    pool.query(
      `SELECT pr.*, rm.file_name AS resume_name, rm.file_url AS resume_url
       FROM profile pr
       LEFT JOIN media_assets rm ON rm.id = pr.resume_media_id
       ORDER BY pr.updated_at DESC
       LIMIT 1`,
    ),
    pool.query(`SELECT * FROM social_links ORDER BY display_order ASC`),
    pool.query(`SELECT * FROM website_settings`),
  ])

  const projectSkillsMap = new Map()
  const skillToProjectSlugs = new Map()
  for (const row of projectSkillsRes.rows) {
    const list = projectSkillsMap.get(row.project_id) || []
    list.push(row.skill_name)
    projectSkillsMap.set(row.project_id, list)

    const slugs = skillToProjectSlugs.get(row.skill_id) || []
    if (row.project_slug && !slugs.includes(row.project_slug)) {
      slugs.push(row.project_slug)
    }
    skillToProjectSlugs.set(row.skill_id, slugs)
  }

  const projectImagesMap = new Map()
  for (const row of projectImagesRes.rows) {
    const list = projectImagesMap.get(row.project_id) || []
    if (row.file_url) {
      list.push({
        url: row.file_url,
        caption: row.caption || '',
        alt: row.alt_text || row.caption || 'Project screenshot',
      })
    }
    projectImagesMap.set(row.project_id, list)
  }

  const experienceSkillsMap = new Map()
  for (const row of experienceSkillsRes.rows) {
    const list = experienceSkillsMap.get(row.experience_id) || []
    list.push(row.skill_name)
    experienceSkillsMap.set(row.experience_id, list)
  }

  const labStepsMap = new Map()
  for (const row of labStepsRes.rows) {
    const list = labStepsMap.get(row.lab_id) || []
    list.push(row)
    labStepsMap.set(row.lab_id, list)
  }

  const labImagesMap = new Map()
  for (const row of labImagesRes.rows) {
    const list = labImagesMap.get(row.lab_id) || []
    if (row.file_url) {
      list.push({
        url: row.file_url,
        caption: row.caption || '',
        alt: row.alt_text || row.caption || 'Lab screenshot',
      })
    }
    labImagesMap.set(row.lab_id, list)
  }

  const labSkillsMap = new Map()
  const skillToLabSlugs = new Map()
  for (const row of labSkillsRes.rows) {
    const list = labSkillsMap.get(row.lab_id) || []
    list.push(row.skill_id)
    labSkillsMap.set(row.lab_id, list)

    const slugs = skillToLabSlugs.get(row.skill_id) || []
    if (row.lab_slug && !slugs.includes(row.lab_slug)) {
      slugs.push(row.lab_slug)
    }
    skillToLabSlugs.set(row.skill_id, slugs)
  }

  const articleTagsMap = new Map()
  for (const row of articleTagsRes.rows) {
    const list = articleTagsMap.get(row.article_id) || []
    list.push(row.tag_name)
    articleTagsMap.set(row.article_id, list)
  }

  const projects = projectsRes.rows.map((r) => {
    const galleryItems = projectImagesMap.get(r.id) || []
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
        : projectSkillsMap.get(r.id) || []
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
      gallery: galleryItems.map((g) => g.url),
      galleryItems,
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
      visibility: 'Public',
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
    technologies: experienceSkillsMap.get(r.id) || [],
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

  const skills = skillsRes.rows.map((r) => {
    const relatedProjectIds = skillToProjectSlugs.get(r.id) || []
    const relatedLabIds = skillToLabSlugs.get(r.id) || []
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

  const labs = labsRes.rows.map((r) => {
    const steps = labStepsMap.get(r.id) || []
    const evidenceItems = labImagesMap.get(r.id) || []
    const stepProcedures = steps.map((st) =>
      st.title ? `${st.title}: ${st.description}` : st.description,
    )
    const stepCommands = steps
      .map((st) => st.command_text)
      .filter(Boolean)
      .join('\n')
    const stepResults = steps
      .map((st) => st.expected_result)
      .filter(Boolean)

    return {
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
      procedure:
        stepProcedures.length > 0
          ? stepProcedures
          : r.procedure
            ? r.procedure.split(/\r?\n/).filter(Boolean)
            : [],
      configSnippet: r.configuration || stepCommands || '',
      screenshots: evidenceItems.map((e) => e.url),
      evidenceItems,
      testingAndResults: [r.testing_method, r.results, ...stepResults]
        .filter(Boolean)
        .join('\n'),
      troubleshootingNotes: r.troubleshooting_notes || '',
      lessonsLearned: r.lessons_learned
        ? r.lessons_learned.split(/\r?\n/).filter(Boolean)
        : [],
      relatedSkillIds: labSkillsMap.get(r.id) || [],
      visibility: 'Public',
      status: toUiStatus(r.status),
      updatedAt: formatDateYmd(r.updated_at),
    }
  })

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

  const certificates = await listCertificates({ publishedOnly: true }).catch(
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
    profile,
    settingsMap,
  }
}

export async function getPublicProjectBySlug(slug) {
  const data = await getPublicPortfolioData()
  return (
    data.projects.find((p) => p.slug === slug || p.id === slug) || null
  )
}

export async function getPublicLabBySlug(slug) {
  const data = await getPublicPortfolioData()
  return data.labs.find((l) => l.slug === slug || l.id === slug) || null
}

export async function getPublicArticleBySlug(slug) {
  const data = await getPublicPortfolioData()
  return data.articles.find((a) => a.slug === slug || a.id === slug) || null
}
