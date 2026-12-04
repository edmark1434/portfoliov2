export const up = (pgm) => {
  pgm.createTable('lab_skills', {
    lab_id: {
      type: 'uuid',
      notNull: true,
      references: 'labs(id)',
      onDelete: 'CASCADE',
    },
    skill_id: {
      type: 'uuid',
      notNull: true,
      references: 'skills(id)',
      onDelete: 'CASCADE',
    },
  })

  pgm.addConstraint('lab_skills', 'lab_skills_pkey', {
    primaryKey: ['lab_id', 'skill_id'],
  })
  pgm.createIndex('lab_skills', 'skill_id')
}

export const down = (pgm) => {
  pgm.dropTable('lab_skills')
}
