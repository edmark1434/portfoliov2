import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'
import { env } from '../config/env.mjs'

const { Client } = pg

function quoteIdentifier(identifier) {
  return `"${identifier.replace(/"/g, '""')}"`
}

export async function ensureDatabaseExists(databaseUrl = env.databaseUrl) {
  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is not set. Create the project root .env from .env.example and configure PostgreSQL.',
    )
  }

  const parsed = new URL(databaseUrl)
  const dbName = decodeURIComponent(parsed.pathname.replace(/^\//, ''))

  if (!dbName) {
    throw new Error('DATABASE_URL must include a database name.')
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(dbName)) {
    throw new Error(
      `Invalid database name "${dbName}". Use letters, numbers, underscores, or hyphens.`,
    )
  }

  const adminUrl = new URL(databaseUrl)
  adminUrl.pathname = '/postgres'

  const client = new Client({ connectionString: adminUrl.toString() })
  await client.connect()

  try {
    const existsRes = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName],
    )

    if (existsRes.rowCount > 0) {
      console.log(`Database "${dbName}" already exists.`)
      return { created: false, dbName }
    }

    await client.query(`CREATE DATABASE ${quoteIdentifier(dbName)}`)
    console.log(`Created database "${dbName}".`)
    return { created: true, dbName }
  } finally {
    await client.end()
  }
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isDirectRun) {
  ensureDatabaseExists().catch((error) => {
    console.error('Failed to ensure database exists:', error.message)
    process.exitCode = 1
  })
}
