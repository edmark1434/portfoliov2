export const up = (pgm) => {
  pgm.createTable('admin_sessions', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    admin_user_id: {
      type: 'uuid',
      notNull: true,
      references: 'admin_users(id)',
      onDelete: 'CASCADE',
    },
    session_token_hash: { type: 'text', notNull: true, unique: true },
    ip_address: { type: 'inet' },
    user_agent: { type: 'text' },
    expires_at: { type: 'timestamptz', notNull: true },
    revoked_at: { type: 'timestamptz' },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  })

  pgm.createIndex('admin_sessions', 'admin_user_id')
  pgm.createIndex('admin_sessions', 'expires_at')
}

export const down = (pgm) => {
  pgm.dropTable('admin_sessions')
}
