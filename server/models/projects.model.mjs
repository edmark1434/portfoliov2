import { pool } from '../config/db.mjs'
import { resolveMediaAssetId } from './media-link.mjs'
import {
  formatDateYmd,
  toDbStatus,
  UI_TO_DB_PROJECT_CATEGORY,
} from '../utils/mappers.mjs'

async function syncProjectGallery(client, projectId, gallery) {
  if (!Array.isArray(gallery)) return
  await client.query(`DELETE FROM project_images WHERE project_id = $1`, [
    projectId,
  ])
  for (let i = 0; i < gallery.length; i += 1) {
    const mediaId = await resolveMediaAssetId(client, {
      url: gallery[i],
      folder: 'projects',
      fileName: `project-gallery-${i + 1}`,
    })
    if (mediaId) {
      await client.query(
        `INSERT INTO project_images (project_id, media_id, display_order)
         VALUES ($1, $2, $3)`,
        [projectId, mediaId, i],
      )
    }
  }
}

async function syncProjectSkills(client, projectId, technologies) {
  if (!Array.isArray(technologies)) return
  await client.query(`DELETE FROM project_skills WHERE project_id = $1`, [
    projectId,
  ])
  for (const rawTech of technologies) {
    const tech = String(rawTech || '').trim()
    if (!tech) continue
    const skillRes = await client.query(
      `SELECT id FROM skills WHERE LOWER(name) = LOWER($1) LIMIT 1`,
      [tech],
    )
    if (skillRes.rows[0]?.id) {
      await client.query(
        `INSERT INTO project_skills (project_id, skill_id)
         VALUES ($1, $2)
         ON CONFLICT (project_id, skill_id) DO NOTHING`,
        [projectId, skillRes.rows[0].id],
      )
    }
  }
}

function normalizeChallengesText(b) {
  if (Array.isArray(b.detailContent?.challenges)) {
    const text = b.detailContent.challenges
      .map((item) => {
        const challenge = String(item?.challenge || '').trim()
        const solution = String(item?.solution || '').trim()
        if (!challenge && !solution) return ''
        return solution ? `${challenge}: ${solution}` : challenge
      })
      .filter(Boolean)
      .join('\n')
    return text || null
  }
  return b.challengesAndLessons ?? null
}

function normalizeLessonsText(b) {
  if (Array.isArray(b.detailContent?.lessons)) {
    const text = b.detailContent.lessons
      .map((line) => String(line || '').trim())
      .filter(Boolean)
      .join('\n')
    return text || null
  }
  return b.lessons ?? null
}

function resolveProjectTechnologies(b) {
  if (Array.isArray(b.technologies) && b.technologies.length > 0) {
    return b.technologies
  }
  if (Array.isArray(b.detailContent?.technologies)) {
    return b.detailContent.technologies
  }
  return b.technologies
}

export async function createProject(b) {
  const client = await pool.connect()
  const status = toDbStatus(b.status)
  const hasDetailContent =
    b.detailContent !== undefined &&
    b.detailContent !== null &&
    typeof b.detailContent === 'object'
  const challengesText = normalizeChallengesText(b)
  const lessonsText = normalizeLessonsText(b)
  const technologies = resolveProjectTechnologies(b)
  try {
    await client.query('BEGIN')
    const coverMediaId = await resolveMediaAssetId(client, {
      mediaId: b.coverMediaId,
      url: b.coverImage,
      folder: 'projects',
      fileName: `${b.slug || b.title || 'project'}-cover`,
    })
    const archMediaId = await resolveMediaAssetId(client, {
      mediaId: b.architectureMediaId,
      url: b.architectureImage,
      folder: 'projects',
      fileName: `${b.slug || b.title || 'project'}-architecture`,
    })
    const result = await client.query(
      `INSERT INTO projects (
         title, slug, short_description, overview, problem_statement, solution_description,
         my_role, responsibilities, challenges, lessons_learned, architecture_description,
         cover_media_id, architecture_media_id,
         category, live_url, repository_url, is_featured, display_order, status, published_at,
         detail_content
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21::jsonb)
       RETURNING id, updated_at`,
      [
        b.title,
        b.slug,
        b.shortDescription || b.title,
        b.fullDescription || null,
        b.problem || null,
        b.solution || null,
        b.role || null,
        Array.isArray(b.responsibilities) ? b.responsibilities.join('\n') : null,
        challengesText,
        lessonsText,
        b.architectureNotes || null,
        coverMediaId ?? null,
        archMediaId ?? null,
        UI_TO_DB_PROJECT_CATEGORY[b.category] || 'web_application',
        b.demoUrl || null,
        b.repoUrl || null,
        Boolean(b.featured),
        Number(b.displayOrder) || 0,
        status,
        status === 'published' ? new Date() : null,
        JSON.stringify(hasDetailContent ? b.detailContent : {}),
      ],
    )
    const projectId = result.rows[0].id
    await syncProjectGallery(client, projectId, b.gallery)
    await syncProjectSkills(client, projectId, technologies)
    await client.query('COMMIT')
    return {
      id: projectId,
      updatedAt: formatDateYmd(result.rows[0].updated_at),
    }
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function updateProject(id, b) {
  const client = await pool.connect()
  const status = b.status ? toDbStatus(b.status) : null
  const hasDetailContent =
    b.detailContent !== undefined &&
    b.detailContent !== null &&
    typeof b.detailContent === 'object'
  const hasChallengesUpdate =
    Array.isArray(b.detailContent?.challenges) ||
    b.challengesAndLessons !== undefined
  const hasLessonsUpdate =
    Array.isArray(b.detailContent?.lessons) || b.lessons !== undefined
  const challengesText = hasChallengesUpdate ? normalizeChallengesText(b) : null
  const lessonsText = hasLessonsUpdate ? normalizeLessonsText(b) : null
  const technologies = resolveProjectTechnologies(b)
  try {
    await client.query('BEGIN')
    const coverMediaId = await resolveMediaAssetId(client, {
      mediaId: b.coverMediaId,
      url: b.coverImage,
      folder: 'projects',
      fileName: `${b.slug || b.title || 'project'}-cover`,
    })
    const archMediaId = await resolveMediaAssetId(client, {
      mediaId: b.architectureMediaId,
      url: b.architectureImage,
      folder: 'projects',
      fileName: `${b.slug || b.title || 'project'}-architecture`,
    })
    await client.query(
      `UPDATE projects SET
         title = COALESCE($2, title),
         slug = COALESCE($3, slug),
         short_description = COALESCE($4, short_description),
         overview = COALESCE($5, overview),
         problem_statement = COALESCE($6, problem_statement),
         solution_description = COALESCE($7, solution_description),
         my_role = COALESCE($8, my_role),
         responsibilities = COALESCE($9, responsibilities),
         challenges = CASE WHEN $10::boolean THEN $11 ELSE challenges END,
         lessons_learned = CASE WHEN $12::boolean THEN $13 ELSE lessons_learned END,
         architecture_description = COALESCE($14, architecture_description),
         cover_media_id = CASE WHEN $15::boolean THEN $16::uuid ELSE cover_media_id END,
         architecture_media_id = CASE WHEN $17::boolean THEN $18::uuid ELSE architecture_media_id END,
         category = COALESCE($19, category),
         live_url = COALESCE($20, live_url),
         repository_url = COALESCE($21, repository_url),
         is_featured = COALESCE($22, is_featured),
         display_order = COALESCE($23, display_order),
         status = COALESCE($24, status),
         published_at = CASE WHEN $24 = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END,
         detail_content = CASE WHEN $25::boolean THEN $26::jsonb ELSE detail_content END,
         updated_at = NOW()
       WHERE id = $1`,
      [
        id,
        b.title ?? null,
        b.slug ?? null,
        b.shortDescription ?? null,
        b.fullDescription ?? null,
        b.problem ?? null,
        b.solution ?? null,
        b.role ?? null,
        Array.isArray(b.responsibilities) ? b.responsibilities.join('\n') : null,
        hasChallengesUpdate,
        challengesText,
        hasLessonsUpdate,
        lessonsText,
        b.architectureNotes ?? null,
        coverMediaId !== undefined,
        coverMediaId ?? null,
        archMediaId !== undefined,
        archMediaId ?? null,
        b.category
          ? UI_TO_DB_PROJECT_CATEGORY[b.category] || 'web_application'
          : null,
        b.demoUrl ?? null,
        b.repoUrl ?? null,
        typeof b.featured === 'boolean' ? b.featured : null,
        typeof b.displayOrder === 'number' ? b.displayOrder : null,
        status,
        hasDetailContent,
        JSON.stringify(hasDetailContent ? b.detailContent : {}),
      ],
    )
    await syncProjectGallery(client, id, b.gallery)
    await syncProjectSkills(client, id, technologies)
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function softDeleteProject(id) {
  await pool.query(
    `UPDATE projects SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1`,
    [id],
  )
}
