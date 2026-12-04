export const up = (pgm) => {
  pgm.createTable('article_tags', {
    article_id: {
      type: 'uuid',
      notNull: true,
      references: 'articles(id)',
      onDelete: 'CASCADE',
    },
    tag_id: {
      type: 'uuid',
      notNull: true,
      references: 'tags(id)',
      onDelete: 'CASCADE',
    },
  })

  pgm.addConstraint('article_tags', 'article_tags_pkey', {
    primaryKey: ['article_id', 'tag_id'],
  })
  pgm.createIndex('article_tags', 'tag_id')
}

export const down = (pgm) => {
  pgm.dropTable('article_tags')
}
