import { pool } from '../config/db.mjs'
import {
  formatDateYmd,
  toDbStatus,
  UI_TO_DB_LAB_CATEGORY,
} from '../utils/mappers.mjs'

export async function createLab(b) {
  const status = toDbStatus(b.status)
  const result = await pool.query(
    `INSERT INTO labs (
       title, slug, short_description, objective, environment_description,
       operating_systems, tools, difficulty, architecture_description,
       procedure, configuration, results, troubleshooting_notes, lessons_learned,
       category, status, published_at
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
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
  return {
    id: result.rows[0].id,
    updatedAt: formatDateYmd(result.rows[0].updated_at),
  }
}

export async function updateLab(id, b) {
  const status = b.status ? toDbStatus(b.status) : null
  await pool.query(
    `UPDATE labs SET
       title = COALESCE($2, title),
       slug = COALESCE($3, slug),
       objective = COALESCE($4, objective),
       environment_description = COALESCE($5, environment_description),
       operating_systems = COALESCE($6, operating_systems),
       tools = COALESCE($7, tools),
       difficulty = COALESCE($8, difficulty),
       architecture_description = COALESCE($9, architecture_description),
       procedure = COALESCE($10, procedure),
       configuration = COALESCE($11, configuration),
       results = COALESCE($12, results),
       troubleshooting_notes = COALESCE($13, troubleshooting_notes),
       lessons_learned = COALESCE($14, lessons_learned),
       category = COALESCE($15, category),
       status = COALESCE($16, status),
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
      Array.isArray(b.procedure) ? b.procedure.join('\n') : null,
      b.configSnippet ?? null,
      b.testingAndResults ?? null,
      b.troubleshootingNotes ?? null,
      Array.isArray(b.lessonsLearned) ? b.lessonsLearned.join('\n') : null,
      b.category ? UI_TO_DB_LAB_CATEGORY[b.category] || 'networking' : null,
      status,
    ],
  )
}

export async function softDeleteLab(id) {
  await pool.query(
    `UPDATE labs SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1`,
    [id],
  )
}
