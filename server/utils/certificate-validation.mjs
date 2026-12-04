export const CERTIFICATE_CATEGORIES = [
  'Development',
  'Networking',
  'IT Support',
  'Cloud',
  'Security',
  'Other',
]

export const ALLOWED_CERTIFICATE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
]

export const MAX_CERTIFICATE_FILE_BYTES = 5 * 1024 * 1024 // 5 MB

export function validateVerificationUrl(rawUrl) {
  if (rawUrl === undefined || rawUrl === null || String(rawUrl).trim() === '') {
    return { valid: true, normalized: '' }
  }
  const trimmed = String(rawUrl).trim()
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        valid: false,
        error: 'Verification URL must use http:// or https://.',
      }
    }
    return { valid: true, normalized: parsed.toString() }
  } catch {
    return {
      valid: false,
      error: 'Verification URL must be a valid URL (e.g. https://example.com/verify/123).',
    }
  }
}

export function validateCertificateMediaUpload({
  fileName,
  mimeType,
  sizeBytes,
}) {
  if (!fileName || String(fileName).trim() === '') {
    return { valid: false, error: 'File name is required.' }
  }
  if (!ALLOWED_CERTIFICATE_MIME_TYPES.includes(mimeType)) {
    return {
      valid: false,
      error: 'Unsupported file type. Allowed formats: PNG, JPG, WebP, SVG, or PDF.',
    }
  }
  const numericSize = Number(sizeBytes)
  if (!Number.isFinite(numericSize) || numericSize < 0) {
    return { valid: false, error: 'Invalid file size.' }
  }
  if (numericSize > MAX_CERTIFICATE_FILE_BYTES) {
    return {
      valid: false,
      error: 'Certificate file exceeds the 5 MB maximum size limit.',
    }
  }
  return { valid: true }
}

function isIsoDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || '').trim())
}

export function validateCertificatePayload(body, { partial = false } = {}) {
  const errors = []

  const title = body.title !== undefined ? String(body.title).trim() : undefined
  const issuer = body.issuer !== undefined ? String(body.issuer).trim() : undefined
  const category =
    body.category !== undefined ? String(body.category).trim() : undefined
  const issueDate = body.issueDate ?? body.issue_date
  const expirationDate = body.expirationDate ?? body.expiration_date
  const verificationUrl = body.verificationUrl ?? body.verification_url

  if (!partial) {
    if (!title) errors.push('Certificate title is required.')
    if (!issuer) errors.push('Issuing organization is required.')
    if (!issueDate || !isIsoDate(issueDate)) {
      errors.push('Issue date is required in YYYY-MM-DD format.')
    }
  } else {
    if (title !== undefined && !title) {
      errors.push('Certificate title cannot be empty.')
    }
    if (issuer !== undefined && !issuer) {
      errors.push('Issuing organization cannot be empty.')
    }
    if (issueDate !== undefined && issueDate !== '' && !isIsoDate(issueDate)) {
      errors.push('Issue date must be in YYYY-MM-DD format.')
    }
  }

  if (
    category !== undefined &&
    category !== '' &&
    !CERTIFICATE_CATEGORIES.includes(category)
  ) {
    errors.push(
      `Category must be one of: ${CERTIFICATE_CATEGORIES.join(', ')}.`,
    )
  }

  if (
    expirationDate !== undefined &&
    expirationDate !== null &&
    String(expirationDate).trim() !== ''
  ) {
    if (!isIsoDate(expirationDate)) {
      errors.push('Expiration date must be in YYYY-MM-DD format.')
    } else if (issueDate && isIsoDate(issueDate) && expirationDate < issueDate) {
      errors.push('Expiration date cannot be earlier than the issue date.')
    }
  }

  if (verificationUrl !== undefined) {
    const urlCheck = validateVerificationUrl(verificationUrl)
    if (!urlCheck.valid) {
      errors.push(urlCheck.error)
    }
  }

  if (body.uploadMeta) {
    const uploadCheck = validateCertificateMediaUpload(body.uploadMeta)
    if (!uploadCheck.valid) {
      errors.push(uploadCheck.error)
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

export function getCredentialStatus({ verificationUrl, credentialId }) {
  const hasValidUrl =
    Boolean(verificationUrl && String(verificationUrl).trim()) &&
    validateVerificationUrl(verificationUrl).valid
  const hasCredentialId = Boolean(credentialId && String(credentialId).trim())
  return hasValidUrl || hasCredentialId ? 'Verified' : 'Completed'
}

export function isAdminAuthorized(req) {
  const configuredToken = process.env.ADMIN_API_TOKEN
  if (!configuredToken) {
    return true
  }
  const authHeader = req?.headers?.authorization || ''
  const bearer = authHeader.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : ''
  const customHeader = req?.headers?.['x-admin-token'] || ''
  return bearer === configuredToken || customHeader === configuredToken
}
