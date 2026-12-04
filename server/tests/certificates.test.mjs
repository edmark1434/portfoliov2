import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getCredentialStatus,
  isAdminAuthorized,
  MAX_CERTIFICATE_FILE_BYTES,
  validateCertificateMediaUpload,
  validateCertificatePayload,
  validateVerificationUrl,
} from '../utils/certificate-validation.mjs'

test('validateVerificationUrl accepts valid http(s) URLs and empty values', () => {
  assert.equal(validateVerificationUrl('').valid, true)
  assert.equal(
    validateVerificationUrl('https://www.credly.com/badges/1234').valid,
    true,
  )
  assert.equal(validateVerificationUrl('http://example.org/cert').valid, true)
})

test('validateVerificationUrl rejects unsafe protocols and malformed URLs', () => {
  assert.equal(validateVerificationUrl('javascript:alert(1)').valid, false)
  assert.equal(validateVerificationUrl('data:text/html,<h1>x</h1>').valid, false)
  assert.equal(validateVerificationUrl('not-a-url').valid, false)
})

test('validateCertificatePayload enforces required fields, categories, and date order', () => {
  const valid = validateCertificatePayload({
    title: 'Networking Fundamentals',
    issuer: 'Cisco Networking Academy',
    category: 'Networking',
    issueDate: '2026-03-15',
    expirationDate: '2029-03-15',
    verificationUrl: 'https://www.credly.com/badges/example',
  })
  assert.equal(valid.valid, true)

  const missingRequired = validateCertificatePayload({})
  assert.equal(missingRequired.valid, false)
  assert.ok(missingRequired.errors.length >= 3)

  const badCategory = validateCertificatePayload({
    title: 'Test',
    issuer: 'Org',
    category: 'InvalidCategory',
    issueDate: '2026-01-01',
  })
  assert.equal(badCategory.valid, false)

  const badDates = validateCertificatePayload({
    title: 'Test',
    issuer: 'Org',
    category: 'Cloud',
    issueDate: '2026-05-01',
    expirationDate: '2025-05-01',
  })
  assert.equal(badDates.valid, false)
})

test('validateCertificateMediaUpload enforces file type and 5 MB limit', () => {
  assert.equal(
    validateCertificateMediaUpload({
      fileName: 'ccna.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1024 * 500,
    }).valid,
    true,
  )

  assert.equal(
    validateCertificateMediaUpload({
      fileName: 'script.exe',
      mimeType: 'application/x-msdownload',
      sizeBytes: 1024,
    }).valid,
    false,
  )

  assert.equal(
    validateCertificateMediaUpload({
      fileName: 'huge.png',
      mimeType: 'image/png',
      sizeBytes: MAX_CERTIFICATE_FILE_BYTES + 1,
    }).valid,
    false,
  )
})

test('getCredentialStatus returns Verified only with valid URL or credential ID', () => {
  assert.equal(
    getCredentialStatus({
      verificationUrl: 'https://example.com/verify/abc',
      credentialId: '',
    }),
    'Verified',
  )
  assert.equal(
    getCredentialStatus({
      verificationUrl: '',
      credentialId: 'CERT-001',
    }),
    'Verified',
  )
  assert.equal(
    getCredentialStatus({
      verificationUrl: 'javascript:alert(1)',
      credentialId: '',
    }),
    'Completed',
  )
  assert.equal(
    getCredentialStatus({
      verificationUrl: '',
      credentialId: '',
    }),
    'Completed',
  )
})

test('isAdminAuthorized checks Bearer / x-admin-token when ADMIN_API_TOKEN is set', () => {
  const prev = process.env.ADMIN_API_TOKEN
  try {
    process.env.ADMIN_API_TOKEN = 'secret-admin-token'
    assert.equal(isAdminAuthorized({ headers: {} }), false)
    assert.equal(
      isAdminAuthorized({ headers: { authorization: 'Bearer wrong' } }),
      false,
    )
    assert.equal(
      isAdminAuthorized({
        headers: { authorization: 'Bearer secret-admin-token' },
      }),
      true,
    )
    assert.equal(
      isAdminAuthorized({ headers: { 'x-admin-token': 'secret-admin-token' } }),
      true,
    )
  } finally {
    if (prev === undefined) {
      delete process.env.ADMIN_API_TOKEN
    } else {
      process.env.ADMIN_API_TOKEN = prev
    }
  }
})
