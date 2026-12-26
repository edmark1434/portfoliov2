import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getAllowedContentTypesForMime,
  getBlobConfig,
  isCompatibleContentType,
} from '../config/blob.mjs'

function withBlobEnv(overrides, fn) {
  const keys = [
    'PORTFOLIO_BLOB_READ_WRITE_TOKEN',
    'PORTFOLIO_BLOB_STORE_ID',
    'PORTFOLIO_BLOB_ACCESS',
    'BLOB_READ_WRITE_TOKEN',
    'BLOB_STORE_ID',
    'BLOB_ACCESS',
  ]
  const previous = Object.fromEntries(keys.map((k) => [k, process.env[k]]))
  try {
    for (const k of keys) delete process.env[k]
    for (const [k, v] of Object.entries(overrides)) {
      if (v !== undefined) process.env[k] = v
    }
    return fn()
  } finally {
    for (const k of keys) {
      if (previous[k] === undefined) delete process.env[k]
      else process.env[k] = previous[k]
    }
  }
}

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

test('getBlobConfig requires credentials and respects PORTFOLIO_BLOB_* precedence', () => {
  withBlobEnv({}, () => {
    assert.throws(() => getBlobConfig(), /not configured/i)
  })

  withBlobEnv(
    {
      PORTFOLIO_BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_portfolio',
      BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_default',
    },
    () => {
      assert.deepEqual(getBlobConfig(), {
        access: 'private',
        isPrivate: true,
        authOptions: { token: 'vercel_blob_rw_portfolio' },
      })
    },
  )

  withBlobEnv({ PORTFOLIO_BLOB_STORE_ID: 'store_XATQKniNAE55nfEA' }, () => {
    assert.deepEqual(getBlobConfig(), {
      access: 'private',
      isPrivate: true,
      authOptions: { storeId: 'store_XATQKniNAE55nfEA' },
    })
  })
})

test('getBlobConfig falls back to BLOB_* and validates access overrides', () => {
  withBlobEnv({ BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_default' }, () => {
    assert.deepEqual(getBlobConfig(), {
      access: 'public',
      isPrivate: false,
      authOptions: {},
    })
  })

  withBlobEnv({ BLOB_STORE_ID: 'store_default' }, () => {
    assert.deepEqual(getBlobConfig(), {
      access: 'public',
      isPrivate: false,
      authOptions: {},
    })
  })

  withBlobEnv(
    {
      PORTFOLIO_BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_portfolio',
      PORTFOLIO_BLOB_ACCESS: 'public',
    },
    () => {
      assert.deepEqual(getBlobConfig(), {
        access: 'public',
        isPrivate: false,
        authOptions: { token: 'vercel_blob_rw_portfolio' },
      })
    },
  )

  withBlobEnv(
    {
      BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_default',
      BLOB_ACCESS: 'private',
    },
    () => {
      assert.deepEqual(getBlobConfig(), {
        access: 'private',
        isPrivate: true,
        authOptions: {},
      })
    },
  )

  withBlobEnv(
    {
      PORTFOLIO_BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_portfolio',
      PORTFOLIO_BLOB_ACCESS: 'invalid',
    },
    () => {
      assert.throws(() => getBlobConfig(), /BLOB_ACCESS/i)
    },
  )
})
