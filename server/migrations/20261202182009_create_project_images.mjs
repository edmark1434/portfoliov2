export const up = (pgm) => {
  pgm.createTable('project_images', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    project_id: {
      type: 'uuid',
      notNull: true,
      references: 'projects(id)',
      onDelete: 'CASCADE',
    },
    media_id: {
      type: 'uuid',
      notNull: true,
      references: 'media_assets(id)',
      onDelete: 'CASCADE',
    },
    caption: { type: 'varchar(255)' },
    display_order: { type: 'integer', notNull: true, default: 0 },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  })

  pgm.createIndex('project_images', 'project_id')
  pgm.createIndex('project_images', 'media_id')
}

export const down = (pgm) => {
  pgm.dropTable('project_images')
}
