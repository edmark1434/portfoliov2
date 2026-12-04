export const up = (pgm) => {
  pgm.createTable('experience_skills', {
    experience_id: {
      type: 'uuid',
      notNull: true,
      references: 'experiences(id)',
      onDelete: 'CASCADE',
    },
    skill_id: {
      type: 'uuid',
      notNull: true,
      references: 'skills(id)',
      onDelete: 'CASCADE',
    },
  })

  pgm.addConstraint('experience_skills', 'experience_skills_pkey', {
    primaryKey: ['experience_id', 'skill_id'],
  })
  pgm.createIndex('experience_skills', 'skill_id')
}

export const down = (pgm) => {
  pgm.dropTable('experience_skills')
}
