import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getAllowedContentTypesForMime,
  getBlobConfig,
  isCompatibleContentType,
} from '../config/blob.mjs'

test('getAllowedContentTypesForMime handles standard and ICO MIME aliases', () => {
  assert.deepEqual(getAllowedContentTypesForMime('image/png'), ['image/png'])
  assert.deepEqual(getAllowedContentTypesForMime('Image/WEBP; charset=utf-8'), [
    'image/webp',
  ])
  assert.deepEqual(getAllowedContentTypesForMime('image/x-icon'), [
    'image/x-icon',
    'image/vnd.microsoft.icon',
  ])
  assert.deepEqual(getAllowedContentTypesForMime('image/vnd.microsoft.icon'), [
    'image/x-icon',
    'image/vnd.microsoft.icon',
  ])
})

test('isCompatibleContentType normalizes charset and accepts ICO aliases', () => {
  assert.equal(isCompatibleContentType('image/png', 'image/png'), true)
  assert.equal(
    isCompatibleContentType('image/svg+xml; charset=utf-8', 'image/svg+xml'),
    true,
  )
  assert.equal(
    isCompatibleContentType('image/vnd.microsoft.icon', 'image/x-icon'),
    true,
  )
  assert.equal(
    isCompatibleContentType('image/x-icon', 'image/vnd.microsoft.icon'),
    true,
  )
  assert.equal(isCompatibleContentType('image/jpeg', 'image/png'), false)
  assert.equal(isCompatibleContentType('', 'image/png'), false)
})

test('getBlobConfig requires token or store ID and validates BLOB_ACCESS', () => {
  const prevToken = process.env.BLOB_READ_WRITE_TOKEN
  const prevStoreId = process.env.BLOB_STORE_ID
  const prevAccess = process.env.BLOB_ACCESS

  try {
    delete process.env.BLOB_READ_WRITE_TOKEN
    delete process.env.BLOB_STORE_ID
    delete process.env.BLOB_ACCESS
    assert.throws(() => getBlobConfig(), /not configured/i)

    process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_test'
    assert.deepEqual(getBlobConfig(), { access: 'public' })

    delete process.env.BLOB_READ_WRITE_TOKEN
    process.env.BLOB_STORE_ID = 'store_test123'
    process.env.BLOB_ACCESS = 'private'
    assert.deepEqual(getBlobConfig(), { access: 'private' })

    process.env.BLOB_ACCESS = 'invalid'
    assert.throws(() => getBlobConfig(), /BLOB_ACCESS/i)
  } finally {
    if (prevToken === undefined) delete process.env.BLOB_READ_WRITE_TOKEN
    else process.env.BLOB_READ_WRITE_TOKEN = prevToken
    if (prevStoreId === undefined) delete process.env.BLOB_STORE_ID
    else process.env.BLOB_STORE_ID = prevStoreId
    if (prevAccess === undefined) delete process.env.BLOB_ACCESS
    else process.env.BLOB_ACCESS = prevAccess
  }
})
