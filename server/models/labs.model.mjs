import { pool } from '../config/db.mjs'
import { isUuid } from '../utils/http.mjs'
import { resolveMediaAssetId } from './media-link.mjs'
import {
  formatDateYmd,
  toDbStatus,
  UI_TO_DB_LAB_CATEGORY,
} from '../utils/mappers.mjs'

async function syncLabImages(client, labId, screenshots) {
  if (!Array.isArray(screenshots)) return
  await client.query(`DELETE FROM lab_images WHERE lab_id = $1`, [labId])
  for (let i = 0; i < screenshots.length; i += 1) {
    const mediaId = await resolveMediaAssetId(client, {
      url: screenshots[i],
      folder: 'labs',
      fileName: `lab-screenshot-${i + 1}`,
    })
    if (mediaId) {
      await client.query(
        `INSERT INTO lab_images (lab_id, media_id, display_order)
         VALUES ($1, $2, $3)`,
        [labId, mediaId, i],
      )
    }
  }
}

async function syncLabSkills(client, labId, skillIds) {
  if (!Array.isArray(skillIds)) return
  await client.query(`DELETE FROM lab_skills WHERE lab_id = $1`, [labId])
  for (const skillId of skillIds) {
    if (!isUuid(skillId)) continue
    await client.query(
      `INSERT INTO lab_skills (lab_id, skill_id)
       SELECT $1, id FROM skills WHERE id = $2
       ON CONFLICT (lab_id, skill_id) DO NOTHING`,
      [labId, skillId],
    )
  }
}

export async function createLab(b) {
  const client = await pool.connect()
  const status = toDbStatus(b.status)
  try {
    await client.query('BEGIN')
    const diagramMediaId = await resolveMediaAssetId(client, {
      mediaId: b.diagramMediaId,
      url: b.diagramImage,
      folder: 'labs',
      fileName: `${b.slug || b.title || 'lab'}-diagram`,
    })
    const result = await client.query(
      `INSERT INTO labs (
         title, slug, short_description, objective, environment_description,
         operating_systems, tools, difficulty, architecture_description,
         architecture_media_id,
         procedure, configuration, results, troubleshooting_notes, lessons_learned,
         category, status, published_at
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
       RETURNING id, updated_at`,
      [
        b.title,
        b.slug,
        b.objective || b.title,
        b.objective || b.title,
        b.environment || null,
        Array.isArray(b.operatingSystems) ? b.operatingSystems.join(', ') : null,
        Array.isArray(b.tools) ? b.tools.join(', ') : null,
        b.difficulty ? String(b.difficulty).toLowerCase() : null,
        b.diagramNotes || null,
        diagramMediaId ?? null,
        Array.isArray(b.procedure) ? b.procedure.join('\n') : null,
        b.configSnippet || null,
        b.testingAndResults || null,
        b.troubleshootingNotes || null,
        Array.isArray(b.lessonsLearned) ? b.lessonsLearned.join('\n') : null,
        UI_TO_DB_LAB_CATEGORY[b.category] || 'networking',
        status,
        status === 'published' ? new Date() : null,
      ],
    )
    const labId = result.rows[0].id
    await syncLabImages(client, labId, b.screenshots)
    await syncLabSkills(client, labId, b.relatedSkillIds)
    await client.query('COMMIT')
    return {
      id: labId,
      updatedAt: formatDateYmd(result.rows[0].updated_at),
    }
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function updateLab(id, b) {
  const client = await pool.connect()
  const status = b.status ? toDbStatus(b.status) : null
  try {
    await client.query('BEGIN')
    const diagramMediaId = await resolveMediaAssetId(client, {
      mediaId: b.diagramMediaId,
      url: b.diagramImage,
      folder: 'labs',
      fileName: `${b.slug || b.title || 'lab'}-diagram`,
    })
    await client.query(
      `UPDATE labs SET
         title = COALESCE($2, title),
         slug = COALESCE($3, slug),
         objective = COALESCE($4, objective),
         environment_description = COALESCE($5, environment_description),
         operating_systems = COALESCE($6, operating_systems),
         tools = COALESCE($7, tools),
         difficulty = COALESCE($8, difficulty),
         architecture_description = COALESCE($9, architecture_description),
         architecture_media_id = CASE WHEN $10::boolean THEN $11::uuid ELSE architecture_media_id END,
         procedure = COALESCE($12, procedure),
         configuration = COALESCE($13, configuration),
         results = COALESCE($14, results),
         troubleshooting_notes = COALESCE($15, troubleshooting_notes),
         lessons_learned = COALESCE($16, lessons_learned),
         category = COALESCE($17, category),
         status = COALESCE($18, status),
         updated_at = NOW()
       WHERE id = $1`,
      [
        id,
        b.title ?? null,
        b.slug ?? null,
        b.objective ?? null,
        b.environment ?? null,
        Array.isArray(b.operatingSystems) ? b.operatingSystems.join(', ') : null,
        Array.isArray(b.tools) ? b.tools.join(', ') : null,
        b.difficulty ? String(b.difficulty).toLowerCase() : null,
        b.diagramNotes ?? null,
        diagramMediaId !== undefined,
        diagramMediaId ?? null,
        Array.isArray(b.procedure) ? b.procedure.join('\n') : null,
        b.configSnippet ?? null,
        b.testingAndResults ?? null,
        b.troubleshootingNotes ?? null,
        Array.isArray(b.lessonsLearned) ? b.lessonsLearned.join('\n') : null,
        b.category ? UI_TO_DB_LAB_CATEGORY[b.category] || 'networking' : null,
        status,
      ],
    )
    await syncLabImages(client, id, b.screenshots)
    await syncLabSkills(client, id, b.relatedSkillIds)
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function softDeleteLab(id) {
  await pool.query(
    `UPDATE labs SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1`,
    [id],
  )
}
