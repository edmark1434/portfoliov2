export const up = (pgm) => {
  pgm.createTable('projects', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    title: { type: 'varchar(200)', notNull: true },
    slug: { type: 'varchar(220)', notNull: true, unique: true },
    short_description: { type: 'text', notNull: true },
    overview: { type: 'text' },
    problem_statement: { type: 'text' },
    solution_description: { type: 'text' },
    my_role: { type: 'varchar(200)' },
    responsibilities: { type: 'text' },
    challenges: { type: 'text' },
    lessons_learned: { type: 'text' },
    architecture_description: { type: 'text' },
    architecture_media_id: {
      type: 'uuid',
      references: 'media_assets(id)',
      onDelete: 'SET NULL',
    },
    cover_media_id: {
      type: 'uuid',
      references: 'media_assets(id)',
      onDelete: 'SET NULL',
    },
    category: {
      type: 'varchar(100)',
      notNull: true,
      check:
        "category IN ('web_application', 'backend_api', 'mobile', 'database', 'networking', 'infrastructure', 'security', 'other')",
    },
    project_type: {
      type: 'varchar(100)',
      check:
        "project_type IS NULL OR project_type IN ('academic', 'capstone', 'personal', 'freelance', 'collaborative', 'internship')",
    },
    live_url: { type: 'text' },
    repository_url: { type: 'text' },
    video_url: { type: 'text' },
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

  pgm.createIndex('projects', 'status')
  pgm.createIndex('projects', 'category')
  pgm.createIndex('projects', 'is_featured')
  pgm.createIndex('projects', 'display_order')
  pgm.createIndex('projects', 'deleted_at')
}

export const down = (pgm) => {
  pgm.dropTable('projects')
}
