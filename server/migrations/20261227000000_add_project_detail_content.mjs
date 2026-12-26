export const up = (pgm) => {
  pgm.addColumn('projects', {
    detail_content: {
      type: 'jsonb',
      notNull: true,
      default: pgm.func("'{}'::jsonb"),
    },
  })
}

export const down = (pgm) => {
  pgm.dropColumn('projects', 'detail_content')
}
