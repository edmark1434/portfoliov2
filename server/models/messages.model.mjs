import { pool } from '../config/db.mjs'
import { formatDateTimeShort } from '../utils/mappers.mjs'

export async function createMessage({
  senderName,
  senderEmail,
  subject,
  messageBody,
  ipAddress,
  userAgent,
}) {
  const result = await pool.query(
    `INSERT INTO contact_messages (sender_name, sender_email, subject, message_body, status, ip_address, user_agent)
     VALUES ($1,$2,$3,$4,'unread',$5,$6)
     RETURNING id, created_at`,
    [
      senderName,
      senderEmail,
      subject || null,
      messageBody,
      ipAddress,
      userAgent,
    ],
  )
  return {
    id: result.rows[0].id,
    receivedAt: formatDateTimeShort(result.rows[0].created_at),
  }
}

export async function updateMessageStatus(id, { read, archived, spam }) {
  const nextStatus = spam
    ? 'spam'
    : archived
      ? 'archived'
      : read
        ? 'read'
        : 'unread'

  await pool.query(
    `UPDATE contact_messages SET
       status = $2,
       read_at = CASE WHEN $2 = 'read' THEN COALESCE(read_at, NOW()) WHEN $2 = 'unread' THEN NULL ELSE read_at END,
       archived_at = CASE WHEN $2 = 'archived' THEN NOW() ELSE NULL END
     WHERE id = $1`,
    [id, nextStatus],
  )
}

export async function deleteMessage(id) {
  await pool.query(`DELETE FROM contact_messages WHERE id = $1`, [id])
}
