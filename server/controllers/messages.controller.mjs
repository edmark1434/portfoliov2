import { logAudit } from '../config/db.mjs'
import * as messagesModel from '../models/messages.model.mjs'
import { isUuid, readJsonBody, sendJson } from '../utils/http.mjs'

export async function createMessageHandler(req, res) {
  const body = await readJsonBody(req)
  const senderName = String(body.name || '').trim()
  const senderEmail = String(body.email || '').trim()
  const subject = String(body.subject || '').trim()
  const messageBody = String(body.message || '').trim()

  if (
    senderName.length < 2 ||
    !senderEmail.includes('@') ||
    messageBody.length < 5
  ) {
    sendJson(res, 400, {
      error: 'Please provide a valid name, email, and message.',
    })
    return
  }

  const created = await messagesModel.createMessage({
    senderName,
    senderEmail,
    subject,
    messageBody,
    ipAddress: req.socket?.remoteAddress || null,
    userAgent: req.headers['user-agent'] || null,
  })
  sendJson(res, 201, created)
}

export async function updateMessageHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid message ID.' })
    return
  }
  const body = await readJsonBody(req)
  await messagesModel.updateMessageStatus(params.id, body)
  sendJson(res, 200, { ok: true })
}

export async function deleteMessageHandler(req, res, params) {
  if (!isUuid(params.id)) {
    sendJson(res, 400, { error: 'Invalid message ID.' })
    return
  }
  await messagesModel.deleteMessage(params.id)
  await logAudit('DELETE_MESSAGE', 'contact_messages', params.id, params.id, req)
  sendJson(res, 200, { ok: true })
}
