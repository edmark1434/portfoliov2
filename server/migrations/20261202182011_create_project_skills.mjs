export const up = (pgm) => {
  pgm.createTable('project_skills', {
    project_id: {
      type: 'uuid',
      notNull: true,
      references: 'projects(id)',
      onDelete: 'CASCADE',
    },
    skill_id: {
      type: 'uuid',
      notNull: true,
      references: 'skills(id)',
      onDelete: 'CASCADE',
    },
  })

  pgm.addConstraint('project_skills', 'project_skills_pkey', {
    primaryKey: ['project_id', 'skill_id'],
  })
  pgm.createIndex('project_skills', 'skill_id')
}

export const down = (pgm) => {
  pgm.dropTable('project_skills')
}
