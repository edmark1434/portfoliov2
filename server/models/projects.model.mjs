import { pool } from '../config/db.mjs'
import {
  formatDateYmd,
  toDbStatus,
  UI_TO_DB_PROJECT_CATEGORY,
} from '../utils/mappers.mjs'

export async function createProject(b) {
  const status = toDbStatus(b.status)
  const result = await pool.query(
    `INSERT INTO projects (
       title, slug, short_description, overview, problem_statement, solution_description,
       my_role, responsibilities, challenges, architecture_description,
       category, live_url, repository_url, is_featured, display_order, status, published_at
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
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
      UI_TO_DB_PROJECT_CATEGORY[b.category] || 'web_application',
      b.demoUrl || null,
      b.repoUrl || null,
      Boolean(b.featured),
      Number(b.displayOrder) || 0,
      status,
      status === 'published' ? new Date() : null,
    ],
  )
  return {
    id: result.rows[0].id,
    updatedAt: formatDateYmd(result.rows[0].updated_at),
  }
}

export async function updateProject(id, b) {
  const status = b.status ? toDbStatus(b.status) : null
  await pool.query(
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
       category = COALESCE($12, category),
       live_url = COALESCE($13, live_url),
       repository_url = COALESCE($14, repository_url),
       is_featured = COALESCE($15, is_featured),
       display_order = COALESCE($16, display_order),
       status = COALESCE($17, status),
       published_at = CASE WHEN $17 = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END,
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
}

export async function softDeleteProject(id) {
  await pool.query(
    `UPDATE projects SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1`,
    [id],
  )
}
