export const up = (pgm) => {
  pgm.createTable('lab_steps', {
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
    step_number: { type: 'integer', notNull: true },
    title: { type: 'varchar(200)', notNull: true },
    description: { type: 'text', notNull: true },
    command_text: { type: 'text' },
    expected_result: { type: 'text' },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  })

  pgm.createIndex('lab_steps', ['lab_id', 'step_number'])
}

export const down = (pgm) => {
  pgm.dropTable('lab_steps')
}
