export const up = (pgm) => {
  pgm.createTable('lab_images', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    lab_id: {
      type: 'uuid',
      notNull: true,
      references: 'labs(id)',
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
  })

  pgm.createIndex('lab_images', 'lab_id')
  pgm.createIndex('lab_images', 'media_id')
}

export const down = (pgm) => {
  pgm.dropTable('lab_images')
}
