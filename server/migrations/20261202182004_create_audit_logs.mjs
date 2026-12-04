export const up = (pgm) => {
  pgm.createTable('audit_logs', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    admin_user_id: {
      type: 'uuid',
      references: 'admin_users(id)',
      onDelete: 'SET NULL',
    },
    action: { type: 'varchar(100)', notNull: true },
    entity_type: { type: 'varchar(100)' },
    entity_id: { type: 'uuid' },
    description: { type: 'text' },
    ip_address: { type: 'inet' },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  })

  pgm.createIndex('audit_logs', 'admin_user_id')
  pgm.createIndex('audit_logs', 'action')
  pgm.createIndex('audit_logs', 'created_at')
}

export const down = (pgm) => {
  pgm.dropTable('audit_logs')
}
