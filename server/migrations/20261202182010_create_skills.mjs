export const up = (pgm) => {
  pgm.createTable('skills', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    name: { type: 'varchar(100)', notNull: true, unique: true },
    category: { type: 'varchar(100)', notNull: true },
    description: { type: 'text' },
    experience_level: {
      type: 'varchar(50)',
      check:
        "experience_level IS NULL OR experience_level IN ('learning', 'familiar', 'hands_on_practice', 'project_experience', 'professional_experience')",
    },
    icon_name: { type: 'varchar(100)' },
    icon_media_id: {
      type: 'uuid',
      references: 'media_assets(id)',
      onDelete: 'SET NULL',
    },
    display_order: { type: 'integer', notNull: true, default: 0 },
    is_visible: { type: 'boolean', notNull: true, default: true },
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

  pgm.createIndex('skills', 'category')
  pgm.createIndex('skills', 'is_visible')
  pgm.createIndex('skills', 'display_order')
}

export const down = (pgm) => {
  pgm.dropTable('skills')
}
