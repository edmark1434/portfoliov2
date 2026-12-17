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

export async function createProject(b) {
  const client = await pool.connect()
  const status = toDbStatus(b.status)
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
         my_role, responsibilities, challenges, architecture_description,
         cover_media_id, architecture_media_id,
         category, live_url, repository_url, is_featured, display_order, status, published_at
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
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
        b.challengesAndLessons || null,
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
      ],
    )
    const projectId = result.rows[0].id
    await syncProjectGallery(client, projectId, b.gallery)
    await syncProjectSkills(client, projectId, b.technologies)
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
         challenges = COALESCE($10, challenges),
         architecture_description = COALESCE($11, architecture_description),
         cover_media_id = CASE WHEN $12::boolean THEN $13::uuid ELSE cover_media_id END,
         architecture_media_id = CASE WHEN $14::boolean THEN $15::uuid ELSE architecture_media_id END,
         category = COALESCE($16, category),
         live_url = COALESCE($17, live_url),
         repository_url = COALESCE($18, repository_url),
         is_featured = COALESCE($19, is_featured),
         display_order = COALESCE($20, display_order),
         status = COALESCE($21, status),
         published_at = CASE WHEN $21 = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END,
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
        b.challengesAndLessons ?? null,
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
      ],
    )
    await syncProjectGallery(client, id, b.gallery)
    await syncProjectSkills(client, id, b.technologies)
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
