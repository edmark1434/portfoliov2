export const up = (pgm) => {
  pgm.createTable('certificates', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    title: { type: 'varchar(250)', notNull: true },
    issuer: { type: 'varchar(200)', notNull: true },
    category: {
      type: 'varchar(100)',
      notNull: true,
      default: 'Other',
      check:
        "category IN ('Development', 'Networking', 'IT Support', 'Cloud', 'Security', 'Other')",
    },
    description: { type: 'text' },
    credential_id: { type: 'varchar(160)' },
    verification_url: { type: 'text' },
    issue_date: { type: 'date', notNull: true },
    expiration_date: { type: 'date' },
    media_asset_id: {
      type: 'uuid',
      references: 'media_assets(id)',
      onDelete: 'SET NULL',
    },
    is_featured: { type: 'boolean', notNull: true, default: false },
    is_published: { type: 'boolean', notNull: true, default: false },
    sort_order: { type: 'integer', notNull: true, default: 0 },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
    updated_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  })

  pgm.createIndex('certificates', 'category')
  pgm.createIndex('certificates', 'is_published')
  pgm.createIndex('certificates', 'is_featured')
  pgm.createIndex('certificates', 'issue_date')
  pgm.createIndex('certificates', 'sort_order')
  pgm.createIndex('certificates', 'media_asset_id')
}

export const down = (pgm) => {
  pgm.dropTable('certificates')
}
