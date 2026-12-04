export const up = (pgm) => {
  pgm.createTable('articles', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    title: { type: 'varchar(250)', notNull: true },
    slug: { type: 'varchar(270)', notNull: true, unique: true },
    excerpt: { type: 'text' },
    content: { type: 'text', notNull: true },
    cover_media_id: {
      type: 'uuid',
      references: 'media_assets(id)',
      onDelete: 'SET NULL',
    },
    category: { type: 'varchar(100)' },
    author_id: {
      type: 'uuid',
      references: 'admin_users(id)',
      onDelete: 'SET NULL',
    },
    seo_title: { type: 'varchar(250)' },
    seo_description: { type: 'text' },
    is_featured: { type: 'boolean', notNull: true, default: false },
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

  pgm.createIndex('articles', 'status')
  pgm.createIndex('articles', 'category')
  pgm.createIndex('articles', 'author_id')
  pgm.createIndex('articles', 'published_at')
  pgm.createIndex('articles', 'deleted_at')
}

export const down = (pgm) => {
  pgm.dropTable('articles')
}
