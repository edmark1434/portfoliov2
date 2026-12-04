export const up = (pgm) => {
  pgm.createTable('portfolio_projects', {
    id: 'id',
    title: { type: 'varchar(160)', notNull: true },
    slug: { type: 'varchar(160)', notNull: true, unique: true },
    description: { type: 'text', notNull: true },
    technologies: {
      type: 'text[]',
      notNull: true,
      default: pgm.func('ARRAY[]::text[]'),
    },
    project_url: { type: 'text' },
    source_url: { type: 'text' },
    featured: { type: 'boolean', notNull: true, default: false },
    display_order: { type: 'integer', notNull: true, default: 0 },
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

  pgm.createIndex('portfolio_projects', 'display_order')
}

export const down = (pgm) => {
  pgm.dropTable('portfolio_projects')
}
