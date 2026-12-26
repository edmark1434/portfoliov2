import { pool } from '../config/db.mjs'
import { resolveMediaAssetId } from './media-link.mjs'

export async function upsertProfileAndSocials(b) {
  const client = await pool.connect()
  const hasPhotoMediaId =
    Object.hasOwn(b, 'photoMediaId') || Object.hasOwn(b, 'photoUrl')
  const hasResumeMediaId =
    Object.hasOwn(b, 'resumeMediaId') || Object.hasOwn(b, 'resumeFileUrl')
  try {
    await client.query('BEGIN')
    const photoMediaId = hasPhotoMediaId
      ? await resolveMediaAssetId(client, {
          mediaId: b.photoMediaId,
          url: b.photoUrl,
          folder: 'profile',
          fileName: 'profile-photo',
        })
      : null
    const resumeMediaId = hasResumeMediaId
      ? await resolveMediaAssetId(client, {
          mediaId: b.resumeMediaId,
          url: b.resumeFileUrl,
          folder: 'resume',
          fileName: b.resumeFileName || 'resume.pdf',
        })
      : null
    const existing = await client.query(`SELECT id FROM profile LIMIT 1`)
    let profileId

    if (existing.rows.length > 0) {
      profileId = existing.rows[0].id
      await client.query(
        `UPDATE profile SET
           full_name = $2,
           professional_title = $3,
           short_bio = $4,
           about_content = $5,
           location = $6,
           email = $7,
           availability_text = $8,
           profile_media_id = CASE WHEN $9::boolean THEN $10::uuid ELSE profile_media_id END,
           resume_media_id = CASE WHEN $11::boolean THEN $12::uuid ELSE resume_media_id END,
           updated_at = NOW()
         WHERE id = $1`,
        [
          profileId,
          b.fullName,
          b.professionalTitle || null,
          b.shortIntroduction || b.headline || null,
          b.aboutMe || null,
          b.location || null,
          b.email || null,
          b.availability || null,
          hasPhotoMediaId,
          photoMediaId ?? null,
          hasResumeMediaId,
          resumeMediaId ?? null,
        ],
      )
    } else {
      const ins = await client.query(
        `INSERT INTO profile (full_name, professional_title, short_bio, about_content, location, email, availability_text, profile_media_id, resume_media_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         RETURNING id`,
        [
          b.fullName,
          b.professionalTitle || null,
          b.shortIntroduction || b.headline || null,
          b.aboutMe || null,
          b.location || null,
          b.email || null,
          b.availability || null,
          photoMediaId ?? null,
          resumeMediaId ?? null,
        ],
      )
      profileId = ins.rows[0].id
    }

    await client.query(`DELETE FROM social_links WHERE profile_id = $1`, [
      profileId,
    ])
    const linksToSave = [
      b.githubUrl
        ? { platform: 'GitHub', label: 'GitHub', url: b.githubUrl }
        : null,
      b.linkedinUrl
        ? { platform: 'LinkedIn', label: 'LinkedIn', url: b.linkedinUrl }
        : null,
      b.email
        ? { platform: 'Email', label: 'Email', url: `mailto:${b.email}` }
        : null,
      ...(Array.isArray(b.otherLinks)
        ? b.otherLinks.map((l) => ({
            platform: l.label || 'Website',
            label: l.label || 'Website',
            url: l.url,
          }))
        : []),
    ].filter((item) => item && item.url)

    for (let i = 0; i < linksToSave.length; i += 1) {
      const item = linksToSave[i]
      await client.query(
        `INSERT INTO social_links (profile_id, platform, label, url, display_order, is_visible)
         VALUES ($1,$2,$3,$4,$5,true)`,
        [profileId, item.platform, item.label, item.url, i + 1],
      )
    }

    await client.query('COMMIT')
    return profileId
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function upsertWebsiteSettings(settingsObject) {
  const entries = Object.entries(settingsObject)
  if (entries.length === 0) return
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    for (const [key, value] of entries) {
      await client.query(
        `INSERT INTO website_settings (setting_key, setting_value, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (setting_key)
         DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = NOW()`,
        [key, JSON.stringify(value)],
      )
    }
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
