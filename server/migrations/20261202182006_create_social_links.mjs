export const up = (pgm) => {
  pgm.createTable('social_links', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    profile_id: {
      type: 'uuid',
      notNull: true,
      references: 'profile(id)',
      onDelete: 'CASCADE',
    },
    platform: { type: 'varchar(50)', notNull: true },
    label: { type: 'varchar(100)' },
    url: { type: 'text', notNull: true },
    display_order: { type: 'integer', notNull: true, default: 0 },
    is_visible: { type: 'boolean', notNull: true, default: true },
  })

  pgm.createIndex('social_links', 'profile_id')
  pgm.createIndex('social_links', 'display_order')
}

export const down = (pgm) => {
  pgm.dropTable('social_links')
}
