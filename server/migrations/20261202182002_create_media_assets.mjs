export const up = (pgm) => {
  pgm.createTable('media_assets', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    file_name: { type: 'varchar(255)', notNull: true },
    storage_key: { type: 'text', notNull: true, unique: true },
    file_url: { type: 'text' },
    mime_type: { type: 'varchar(100)', notNull: true },
    file_size: { type: 'bigint', notNull: true },
    width: { type: 'integer' },
    height: { type: 'integer' },
    alt_text: { type: 'varchar(255)' },
    folder: { type: 'varchar(100)' },
    uploaded_by: {
      type: 'uuid',
      references: 'admin_users(id)',
      onDelete: 'SET NULL',
    },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  })

  pgm.createIndex('media_assets', 'folder')
  pgm.createIndex('media_assets', 'uploaded_by')
  pgm.createIndex('media_assets', 'created_at')

  pgm.addConstraint('admin_users', 'admin_users_avatar_media_id_fkey', {
    foreignKeys: {
      columns: 'avatar_media_id',
      references: 'media_assets(id)',
      onDelete: 'SET NULL',
    },
  })
}

export const down = (pgm) => {
  pgm.dropConstraint('admin_users', 'admin_users_avatar_media_id_fkey')
  pgm.dropTable('media_assets')
}
