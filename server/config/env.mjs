import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const serverEnvPath = path.resolve(__dirname, '../.env')
const rootEnvPath = path.resolve(__dirname, '../../.env')
const rootEnvLocalPath = path.resolve(__dirname, '../../.env.local')

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex === -1) continue
    const key = trimmed.slice(0, eqIndex).trim()
    const rawValue = trimmed.slice(eqIndex + 1).trim()
    const value = rawValue.replace(/^['"]|['"]$/g, '')
    if (!(key in process.env)) {
      process.env[key] = value
    }
  }
}

export function loadServerEnv() {
  // Precedence: existing process.env > .env.local > .env > server/.env
  parseEnvFile(rootEnvLocalPath)
  parseEnvFile(rootEnvPath)
  parseEnvFile(serverEnvPath)
}

loadServerEnv()

export const env = {
  port: Number(process.env.API_PORT || 4000),
  databaseUrl: process.env.DATABASE_URL || '',
  blobReadWriteToken: (
    process.env.PORTFOLIO_BLOB_READ_WRITE_TOKEN ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    ''
  ).trim(),
  blobStoreId: (
    process.env.PORTFOLIO_BLOB_STORE_ID ||
    process.env.BLOB_STORE_ID ||
    ''
  ).trim(),
  blobWebhookPublicKey: (
    process.env.PORTFOLIO_BLOB_WEBHOOK_PUBLIC_KEY ||
    process.env.BLOB_WEBHOOK_PUBLIC_KEY ||
    ''
  ).trim(),
  blobAccess: (
    process.env.PORTFOLIO_BLOB_ACCESS ||
    process.env.BLOB_ACCESS ||
    (process.env.PORTFOLIO_BLOB_READ_WRITE_TOKEN ||
    process.env.PORTFOLIO_BLOB_STORE_ID
      ? 'private'
      : 'public')
  )
    .trim()
    .toLowerCase(),
  turnstileSiteKey: (
    process.env.TURNSTILE_SITE_KEY ||
    process.env.VITE_TURNSTILE_SITE_KEY ||
    ''
  ).trim(),
  turnstileSecret: (process.env.TURNSTILE_SECRET || '').trim(),
  turnstileHostnames: (process.env.TURNSTILE_HOSTNAMES || '').trim(),
}
