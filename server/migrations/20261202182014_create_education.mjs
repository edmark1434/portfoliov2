export const up = (pgm) => {
  pgm.createTable('education', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    institution_name: { type: 'varchar(200)', notNull: true },
    degree: { type: 'varchar(200)' },
    program: { type: 'varchar(200)' },
    location: { type: 'varchar(150)' },
    description: { type: 'text' },
    achievements: { type: 'text' },
    institution_media_id: {
      type: 'uuid',
      references: 'media_assets(id)',
      onDelete: 'SET NULL',
    },
    start_date: { type: 'date' },
    end_date: { type: 'date' },
    is_current: { type: 'boolean', notNull: true, default: false },
    display_order: { type: 'integer', notNull: true, default: 0 },
    status: {
      type: 'varchar(20)',
      notNull: true,
      default: 'published',
      check: "status IN ('draft', 'published', 'archived')",
    },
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

  pgm.createIndex('education', 'status')
  pgm.createIndex('education', 'display_order')
}

export const down = (pgm) => {
  pgm.dropTable('education')
}
