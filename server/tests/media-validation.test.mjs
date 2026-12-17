import assert from 'node:assert/strict'
import test from 'node:test'
import {
  isValidMediaStorageKey,
  MAX_MEDIA_UPLOAD_BYTES,
  normalizeMediaFolder,
  sanitizeDownloadFileName,
  validateMediaUpload,
} from '../utils/media-validation.mjs'

test('validateMediaUpload accepts supported image and PDF metadata', () => {
  assert.equal(
    validateMediaUpload({
      fileName: 'portfolio.webp',
      mimeType: 'image/webp',
      sizeBytes: 1024,
    }).valid,
    true,
  )
  assert.equal(
    validateMediaUpload({
      fileName: 'certificate.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1024,
    }).valid,
    true,
  )
  assert.equal(
    validateMediaUpload({
      fileName: 'animated.gif',
      mimeType: 'image/gif',
      sizeBytes: 1024,
    }).extension,
    'gif',
  )
})

test('validateMediaUpload rejects unsupported, empty, and oversized files', () => {
  assert.equal(
    validateMediaUpload({
      fileName: 'script.html',
      mimeType: 'text/html',
      sizeBytes: 100,
    }).valid,
    false,
  )
  assert.equal(
    validateMediaUpload({
      fileName: 'empty.png',
      mimeType: 'image/png',
      sizeBytes: 0,
    }).valid,
    false,
  )
  assert.equal(
    validateMediaUpload({
      fileName: 'large.png',
      mimeType: 'image/png',
      sizeBytes: MAX_MEDIA_UPLOAD_BYTES + 1,
    }).valid,
    false,
  )
})

test('media storage keys are constrained to the normalized folder and file type', () => {
  const key = 'projects/550e8400-e29b-41d4-a716-446655440000.jpg'
  const resumeKey = 'resume/550e8400-e29b-41d4-a716-446655440000.pdf'
  assert.equal(normalizeMediaFolder('Projects'), 'projects')
  assert.equal(normalizeMediaFolder('Resume'), 'resume')
  assert.equal(normalizeMediaFolder('../private'), null)
  assert.equal(isValidMediaStorageKey(key, 'Projects', 'image/jpeg'), true)
  assert.equal(isValidMediaStorageKey(resumeKey, 'Resume', 'application/pdf'), true)
  assert.equal(isValidMediaStorageKey(key, 'Profile', 'image/jpeg'), false)
  assert.equal(isValidMediaStorageKey(key, 'Projects', 'image/png'), false)
})

test('favicon ICO MIME types and download filename sanitization are supported', () => {
  assert.equal(
    validateMediaUpload({
      fileName: 'favicon.ico',
      mimeType: 'image/x-icon',
      sizeBytes: 2048,
    }).extension,
    'ico',
  )
  assert.equal(
    validateMediaUpload({
      fileName: 'favicon.ico',
      mimeType: 'image/vnd.microsoft.icon',
      sizeBytes: 2048,
    }).valid,
    true,
  )
  assert.equal(
    sanitizeDownloadFileName('../evil/\r\nEdmark_Resume "2026".pdf'),
    'Edmark_Resume 2026.pdf',
  )
  assert.equal(sanitizeDownloadFileName(''), 'resume.pdf')
})
