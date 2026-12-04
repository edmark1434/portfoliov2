export default function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  level = 'h2',
}: {
  eyebrow: string
  title: string
  description?: string
  id?: string
  level?: 'h1' | 'h2'
}) {
  const Heading = level

  return (
    <header className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <Heading className={level === 'h1' ? 'page-heading' : undefined} id={id}>
        {title}
      </Heading>
      {description && <p className="section-description">{description}</p>}
    </header>
  )
}
