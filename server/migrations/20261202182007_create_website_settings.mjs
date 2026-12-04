export const up = (pgm) => {
  pgm.createTable('website_settings', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    setting_key: { type: 'varchar(100)', notNull: true, unique: true },
    setting_value: { type: 'jsonb', notNull: true },
    description: { type: 'text' },
    updated_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
    updated_by: {
      type: 'uuid',
      references: 'admin_users(id)',
      onDelete: 'SET NULL',
    },
  })
}

export const down = (pgm) => {
  pgm.dropTable('website_settings')
}
