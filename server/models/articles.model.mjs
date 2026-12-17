import { pool } from '../config/db.mjs'
import { resolveMediaAssetId } from './media-link.mjs'
import { formatDateYmd, parseDateOrNull, toDbStatus } from '../utils/mappers.mjs'

async function syncArticleTags(client, articleId, tags) {
  if (!Array.isArray(tags)) return
  await client.query(`DELETE FROM article_tags WHERE article_id = $1`, [
    articleId,
  ])
  for (const rawTag of tags) {
    const name = String(rawTag || '').trim().slice(0, 100)
    if (!name) continue
    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `tag-${Date.now()}`
    const tagRes = await client.query(
      `INSERT INTO tags (name, slug)
       VALUES ($1, $2)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [name, slug],
    )
    await client.query(
      `INSERT INTO article_tags (article_id, tag_id)
       VALUES ($1, $2)
       ON CONFLICT (article_id, tag_id) DO NOTHING`,
      [articleId, tagRes.rows[0].id],
    )
  }
}

export async function createArticle(b) {
  const client = await pool.connect()
  const status = toDbStatus(b.status)
  try {
    await client.query('BEGIN')
    const coverMediaId = await resolveMediaAssetId(client, {
      mediaId: b.coverMediaId,
      url: b.coverImage,
      folder: 'blog',
      fileName: `${b.slug || b.title || 'article'}-cover`,
    })
    const result = await client.query(
      `INSERT INTO articles (
         title, slug, excerpt, content, cover_media_id, category, seo_title, seo_description, status, published_at
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING id, updated_at`,
      [
        b.title,
        b.slug,
        b.excerpt || null,
        b.content || '',
        coverMediaId ?? null,
        b.category || 'Development',
        b.seoTitle || null,
        b.seoDescription || null,
        status,
        status === 'published'
          ? parseDateOrNull(b.publishDate) || new Date()
          : null,
      ],
    )
    const articleId = result.rows[0].id
    await syncArticleTags(client, articleId, b.tags)
    await client.query('COMMIT')
    return {
      id: articleId,
      updatedAt: formatDateYmd(result.rows[0].updated_at),
    }
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function updateArticle(id, b) {
  const client = await pool.connect()
  const status = b.status ? toDbStatus(b.status) : null
  try {
    await client.query('BEGIN')
    const coverMediaId = await resolveMediaAssetId(client, {
      mediaId: b.coverMediaId,
      url: b.coverImage,
      folder: 'blog',
      fileName: `${b.slug || b.title || 'article'}-cover`,
    })
    await client.query(
      `UPDATE articles SET
         title = COALESCE($2, title),
         slug = COALESCE($3, slug),
         excerpt = COALESCE($4, excerpt),
         content = COALESCE($5, content),
         cover_media_id = CASE WHEN $6::boolean THEN $7::uuid ELSE cover_media_id END,
         category = COALESCE($8, category),
         seo_title = COALESCE($9, seo_title),
         seo_description = COALESCE($10, seo_description),
         status = COALESCE($11, status),
         updated_at = NOW()
       WHERE id = $1`,
      [
        id,
        b.title ?? null,
        b.slug ?? null,
        b.excerpt ?? null,
        b.content ?? null,
        coverMediaId !== undefined,
        coverMediaId ?? null,
        b.category ?? null,
        b.seoTitle ?? null,
        b.seoDescription ?? null,
        status,
      ],
    )
    await syncArticleTags(client, id, b.tags)
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function softDeleteArticle(id) {
  await pool.query(
    `UPDATE articles SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1`,
    [id],
  )
}
