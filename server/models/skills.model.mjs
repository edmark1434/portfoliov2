import { pool } from '../config/db.mjs'
import { isUuid } from '../utils/http.mjs'
import { resolveMediaAssetId } from './media-link.mjs'
import { formatDateYmd, UI_TO_DB_SKILL_LEVEL } from '../utils/mappers.mjs'

async function syncSkillRelations(client, skillId, b) {
  const projectRefs = Array.isArray(b.relatedProjectIds)
    ? b.relatedProjectIds.filter(Boolean)
    : b.relatedProjectId
      ? [b.relatedProjectId]
      : null

  const labRefs = Array.isArray(b.relatedLabIds)
    ? b.relatedLabIds.filter(Boolean)
    : b.relatedLabId
      ? [b.relatedLabId]
      : null

  if (projectRefs !== null) {
    await client.query(`DELETE FROM project_skills WHERE skill_id = $1`, [
      skillId,
    ])
    for (const ref of projectRefs) {
      const projRes = isUuid(ref)
        ? await client.query(`SELECT id FROM projects WHERE id = $1 LIMIT 1`, [
            ref,
          ])
        : await client.query(
            `SELECT id FROM projects WHERE slug = $1 LIMIT 1`,
            [ref],
          )
      if (projRes.rows[0]?.id) {
        await client.query(
          `INSERT INTO project_skills (project_id, skill_id)
           VALUES ($1, $2)
           ON CONFLICT (project_id, skill_id) DO NOTHING`,
          [projRes.rows[0].id, skillId],
        )
      }
    }
  }

  if (labRefs !== null) {
    await client.query(`DELETE FROM lab_skills WHERE skill_id = $1`, [skillId])
    for (const ref of labRefs) {
      const labRes = isUuid(ref)
        ? await client.query(`SELECT id FROM labs WHERE id = $1 LIMIT 1`, [ref])
        : await client.query(`SELECT id FROM labs WHERE slug = $1 LIMIT 1`, [
            ref,
          ])
      if (labRes.rows[0]?.id) {
        await client.query(
          `INSERT INTO lab_skills (lab_id, skill_id)
           VALUES ($1, $2)
           ON CONFLICT (lab_id, skill_id) DO NOTHING`,
          [labRes.rows[0].id, skillId],
        )
      }
    }
  }
}

export async function createSkill(b) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const iconMediaId = await resolveMediaAssetId(client, {
      mediaId: b.iconMediaId,
      url: b.icon,
      folder: 'skills',
      fileName: `${b.name || 'skill'}-icon`,
    })
    const result = await client.query(
      `INSERT INTO skills (name, category, description, experience_level, display_order, is_visible, icon_media_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, updated_at`,
      [
        b.name,
        b.category,
        b.description || null,
        UI_TO_DB_SKILL_LEVEL[b.level] || 'hands_on_practice',
        Number(b.displayOrder) || 0,
        b.visible !== false,
        iconMediaId ?? null,
      ],
    )
    const skillId = result.rows[0].id
    await syncSkillRelations(client, skillId, b)
    await client.query('COMMIT')
    return {
      id: skillId,
      updatedAt: formatDateYmd(result.rows[0].updated_at),
    }
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function updateSkill(id, b) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const iconMediaId = await resolveMediaAssetId(client, {
      mediaId: b.iconMediaId,
      url: b.icon,
      folder: 'skills',
      fileName: `${b.name || 'skill'}-icon`,
    })
    await client.query(
      `UPDATE skills SET
         name = COALESCE($2, name),
         category = COALESCE($3, category),
         description = COALESCE($4, description),
         experience_level = COALESCE($5, experience_level),
         display_order = COALESCE($6, display_order),
         is_visible = COALESCE($7, is_visible),
         icon_media_id = CASE WHEN $8::boolean THEN $9 ELSE icon_media_id END,
         updated_at = NOW()
       WHERE id = $1`,
      [
        id,
        b.name ?? null,
        b.category ?? null,
        b.description ?? null,
        b.level ? UI_TO_DB_SKILL_LEVEL[b.level] || 'hands_on_practice' : null,
        typeof b.displayOrder === 'number' ? b.displayOrder : null,
        typeof b.visible === 'boolean' ? b.visible : null,
        iconMediaId !== undefined,
        iconMediaId ?? null,
      ],
    )
    await syncSkillRelations(client, id, b)
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function deleteSkill(id) {
  await pool.query(`DELETE FROM skills WHERE id = $1`, [id])
}
