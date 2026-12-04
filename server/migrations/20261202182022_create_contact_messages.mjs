export const up = (pgm) => {
  pgm.createTable('contact_messages', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    sender_name: { type: 'varchar(150)', notNull: true },
    sender_email: { type: 'varchar(255)', notNull: true },
    subject: { type: 'varchar(250)' },
    message_body: { type: 'text', notNull: true },
    status: {
      type: 'varchar(20)',
      notNull: true,
      default: 'unread',
      check: "status IN ('unread', 'read', 'archived', 'spam')",
    },
    ip_address: { type: 'inet' },
    user_agent: { type: 'text' },
    read_at: { type: 'timestamptz' },
    archived_at: { type: 'timestamptz' },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  })

  pgm.createIndex('contact_messages', 'status')
  pgm.createIndex('contact_messages', 'created_at')
}

export const down = (pgm) => {
  pgm.dropTable('contact_messages')
}
