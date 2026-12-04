export const up = (pgm) => {
  pgm.createTable('experiences', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    position_title: { type: 'varchar(200)', notNull: true },
    organization_name: { type: 'varchar(200)', notNull: true },
    employment_type: {
      type: 'varchar(50)',
      notNull: true,
      check:
        "employment_type IN ('internship', 'full_time', 'part_time', 'freelance', 'volunteer', 'project', 'other')",
    },
    location: { type: 'varchar(150)' },
    description: { type: 'text' },
    responsibilities: { type: 'text' },
    achievements: { type: 'text' },
    company_media_id: {
      type: 'uuid',
      references: 'media_assets(id)',
      onDelete: 'SET NULL',
    },
    start_date: { type: 'date', notNull: true },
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

  pgm.createIndex('experiences', 'status')
  pgm.createIndex('experiences', 'display_order')
  pgm.createIndex('experiences', 'start_date')
}

export const down = (pgm) => {
  pgm.dropTable('experiences')
}
