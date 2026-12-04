import { pool } from '../config/db.mjs'
import { formatDateYmd, parseDateOrNull, toDbStatus } from '../utils/mappers.mjs'

export async function createArticle(b) {
  const status = toDbStatus(b.status)
  const result = await pool.query(
    `INSERT INTO articles (
       title, slug, excerpt, content, category, seo_title, seo_description, status, published_at
     )
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING id, updated_at`,
    [
      b.title,
      b.slug,
      b.excerpt || null,
      b.content || '',
      b.category || 'Development',
      b.seoTitle || null,
      b.seoDescription || null,
      status,
      status === 'published'
        ? parseDateOrNull(b.publishDate) || new Date()
        : null,
    ],
  )
  return {
    id: result.rows[0].id,
    updatedAt: formatDateYmd(result.rows[0].updated_at),
  }
}

export async function updateArticle(id, b) {
  const status = b.status ? toDbStatus(b.status) : null
  await pool.query(
    `UPDATE articles SET
       title = COALESCE($2, title),
       slug = COALESCE($3, slug),
       excerpt = COALESCE($4, excerpt),
       content = COALESCE($5, content),
       category = COALESCE($6, category),
       seo_title = COALESCE($7, seo_title),
       seo_description = COALESCE($8, seo_description),
       status = COALESCE($9, status),
       updated_at = NOW()
     WHERE id = $1`,
    [
      id,
      b.title ?? null,
      b.slug ?? null,
      b.excerpt ?? null,
      b.content ?? null,
      b.category ?? null,
      b.seoTitle ?? null,
      b.seoDescription ?? null,
      status,
    ],
  )
}

export async function softDeleteArticle(id) {
  await pool.query(
    `UPDATE articles SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1`,
    [id],
  )
}
