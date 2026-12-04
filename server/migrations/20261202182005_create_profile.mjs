export const up = (pgm) => {
  pgm.createTable('profile', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    full_name: { type: 'varchar(150)', notNull: true },
    professional_title: { type: 'varchar(200)' },
    short_bio: { type: 'text' },
    about_content: { type: 'text' },
    location: { type: 'varchar(150)' },
    email: { type: 'varchar(255)' },
    phone: { type: 'varchar(50)' },
    profile_media_id: {
      type: 'uuid',
      references: 'media_assets(id)',
      onDelete: 'SET NULL',
    },
    resume_media_id: {
      type: 'uuid',
      references: 'media_assets(id)',
      onDelete: 'SET NULL',
    },
    availability_status: { type: 'varchar(50)' },
    availability_text: { type: 'varchar(255)' },
    updated_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  })
}

export const down = (pgm) => {
  pgm.dropTable('profile')
}
