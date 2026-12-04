const notes = [
  {
    label: 'On a stage',
    title: '[A talk worth remembering]',
    description:
      'Add the event, a short note about the idea you shared, and a link to the recording or slides.',
    detail: 'TALK · EVENT · YEAR',
  },
  {
    label: 'On the page',
    title: '[A note I put into words]',
    description:
      'A short introduction to an essay, paper, or small observation you want someone to find.',
    detail: 'WRITING · PUBLICATION',
  },
  {
    label: 'After hours',
    title: '[A small thing I made]',
    description:
      'Side projects belong here too: the curious experiments that do not need a grand reason.',
    detail: 'SIDE PROJECT · INDEPENDENT',
  },
  {
    label: 'Out and about',
    title: '[A place that stayed with me]',
    description:
      'Add a personal photograph and a few words. Keep the image yours, and give it useful alt text.',
    detail: 'PHOTO · PLACE · YEAR',
  },
]

export default function ExplorePage() {
  return (
    <main className="page-wrap explore-page">
      <header className="page-hero">
        <p className="eyebrow">The margins and the in-between</p>
        <h1 className="page-heading">A little off the path.</h1>
        <p className="page-intro">
          Talks, notes, experiments, and places that make the work feel more like
          mine. This is the less-polished, more-personal corner.
        </p>
      </header>
      <section
        aria-label="Personal notes and explorations"
        className="explore-grid"
      >
        {notes.map((note) => (
          <article className="card explore-card" key={note.label}>
            <span className="eyebrow">{note.label}</span>
            <h2>{note.title}</h2>
            <p>{note.description}</p>
            <span className="explore-meta">{note.detail}</span>
          </article>
        ))}
      </section>
    </main>
  )
}
