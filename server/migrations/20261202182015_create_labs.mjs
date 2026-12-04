export const up = (pgm) => {
  pgm.createTable('labs', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    title: { type: 'varchar(200)', notNull: true },
    slug: { type: 'varchar(220)', notNull: true, unique: true },
    short_description: { type: 'text', notNull: true },
    objective: { type: 'text', notNull: true },
    environment_description: { type: 'text' },
    operating_systems: { type: 'text' },
    tools: { type: 'text' },
    difficulty: {
      type: 'varchar(30)',
      check:
        "difficulty IS NULL OR difficulty IN ('beginner', 'intermediate', 'advanced')",
    },
    architecture_description: { type: 'text' },
    architecture_media_id: {
      type: 'uuid',
      references: 'media_assets(id)',
      onDelete: 'SET NULL',
    },
    procedure: { type: 'text' },
    configuration: { type: 'text' },
    testing_method: { type: 'text' },
    results: { type: 'text' },
    troubleshooting_notes: { type: 'text' },
    lessons_learned: { type: 'text' },
    category: {
      type: 'varchar(100)',
      notNull: true,
      check:
        "category IN ('networking', 'linux', 'windows', 'sysadmin', 'cloud', 'security', 'monitoring', 'troubleshooting', 'other')",
    },
    is_featured: { type: 'boolean', notNull: true, default: false },
    display_order: { type: 'integer', notNull: true, default: 0 },
    status: {
      type: 'varchar(20)',
      notNull: true,
      default: 'draft',
      check: "status IN ('draft', 'published', 'archived')",
    },
    published_at: { type: 'timestamptz' },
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
    deleted_at: { type: 'timestamptz' },
  })

  pgm.createIndex('labs', 'status')
  pgm.createIndex('labs', 'category')
  pgm.createIndex('labs', 'display_order')
  pgm.createIndex('labs', 'deleted_at')
}

export const down = (pgm) => {
  pgm.dropTable('labs')
}
