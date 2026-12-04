export const up = (pgm) => {
  pgm.createTable('tags', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    name: { type: 'varchar(100)', notNull: true, unique: true },
    slug: { type: 'varchar(120)', notNull: true, unique: true },
  })
}

export const down = (pgm) => {
  pgm.dropTable('tags')
}
