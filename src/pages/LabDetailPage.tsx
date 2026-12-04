import { Link, useParams } from 'react-router-dom'
import { usePortfolioData } from '@/context/portfolio-data'

export default function LabDetailPage() {
  const { slug } = useParams()
  const { labs, getLabBySlug } = usePortfolioData()
  const lab = getLabBySlug(slug)

  if (!lab) {
    return (
      <main className="page-wrap page-hero">
        <p className="eyebrow">Lab not found</p>
        <h1 className="page-heading">That lab isn’t here.</h1>
        <p className="page-intro">
          The lab you’re looking for may not be published yet or has moved.
        </p>
        <div className="hero-actions">
          <Link className="button" to="/labs">
            ← Back to Labs
          </Link>
        </div>
      </main>
    )
  }

  const otherLabs = labs.filter((item) => item.id !== lab.id)

  return (
    <main className="lab-detail-page">
      <div className="detail-back-bar">
        <div className="swiss-container">
          <Link className="text-link" to="/labs">
            <span aria-hidden="true">←</span> Back to Labs
          </Link>
        </div>
      </div>

      <section aria-labelledby="lab-title-heading" className="page-section">
        <div className="swiss-grid detail-hero-grid">
          <header className="detail-hero-header">
            <p className="eyebrow">
              Lab {lab.number} · {lab.groupLabel}
            </p>
            <h1 className="page-heading" id="lab-title-heading">
              {lab.title}
            </h1>
            <p className="page-intro">{lab.summary}</p>
            <p className="lab-status-note mono-label">{lab.status}</p>
          </header>
        </div>
      </section>

      <section aria-labelledby="objective-heading" className="page-section band">
        <div className="swiss-grid detail-split-grid">
          <div className="detail-split-label">
            <p className="eyebrow">Objective</p>
            <h2 id="objective-heading">What this lab verifies.</h2>
          </div>
          <div className="card detail-split-body">
            <p>{lab.objective}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="environment-heading" className="page-section">
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">Environment</p>
            <h2 id="environment-heading">Operating systems, VMs, and tools.</h2>
          </header>
          <div className="detail-overview-grid">
            <article className="card">
              <span className="mono-label">01 · Operating Systems</span>
              <h3>Operating Systems</h3>
              <ul className="detail-bullet-list">
                {lab.environment.operatingSystems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article className="card">
              <span className="mono-label">02 · Virtual Machines</span>
              <h3>Virtual Machines</h3>
              <ul className="detail-bullet-list">
                {lab.environment.virtualMachines.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article className="card">
              <span className="mono-label">03 · Tools</span>
              <h3>Tools</h3>
              <ul className="detail-bullet-list">
                {lab.environment.tools.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section aria-labelledby="diagram-heading" className="page-section band">
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">Network / system diagram</p>
            <h2 id="diagram-heading">Lab topology and layout.</h2>
            <p className="section-description">{lab.diagram.summary}</p>
          </header>
          <div
            aria-label={`${lab.title} topology diagram`}
            className="architecture-diagram"
            role="region"
          >
            {lab.diagram.layers.map((layer, index) => (
              <div className="architecture-layer-wrap" key={layer.label}>
                <div className="card architecture-layer">
                  <span className="mono-label">
                    0{index + 1} · {layer.label}
                  </span>
                  <div className="architecture-nodes">
                    {layer.nodes.map((node) => (
                      <div className="architecture-node" key={node}>
                        {node}
                      </div>
                    ))}
                  </div>
                </div>
                {index < lab.diagram.layers.length - 1 && (
                  <div aria-hidden="true" className="architecture-arrow">
                    ↓
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="procedure-heading" className="page-section">
        <div className="swiss-grid detail-split-grid">
          <div className="detail-split-label">
            <p className="eyebrow">Procedure</p>
            <h2 id="procedure-heading">Step-by-step execution.</h2>
          </div>
          <div className="card detail-split-body">
            <ol className="lab-procedure-list">
              {lab.procedure.map((step, index) => (
                <li key={step}>
                  <span aria-hidden="true" className="mono-label">
                    0{index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section aria-labelledby="configuration-heading" className="page-section band">
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">Configuration</p>
            <h2 id="configuration-heading">{lab.configuration.label}</h2>
          </header>
          <div className="lab-code-wrap">
            <pre className="lab-code-block">
              <code>{lab.configuration.snippet}</code>
            </pre>
          </div>
        </div>
      </section>

      <section aria-labelledby="testing-results-heading" className="page-section">
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">Testing & results</p>
            <h2 id="testing-results-heading">Verification and observed outcomes.</h2>
          </header>
          <div className="detail-challenge-card lab-two-col">
            <article className="card">
              <span className="mono-label">Testing</span>
              <h3>How it was verified</h3>
              <ul className="detail-bullet-list">
                {lab.testing.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article className="card">
              <span className="mono-label">Results</span>
              <h3>Observed outcomes</h3>
              <ul className="detail-bullet-list">
                {lab.results.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section aria-labelledby="troubleshooting-heading" className="page-section band">
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">Troubleshooting</p>
            <h2 id="troubleshooting-heading">Issues encountered and fixes.</h2>
          </header>
          <div className="detail-challenges-list">
            {lab.troubleshooting.map((item, index) => (
              <article className="card detail-challenge-card" key={item.issue}>
                <div className="detail-challenge-col">
                  <span className="mono-label">Issue 0{index + 1}</span>
                  <h3>{item.issue}</h3>
                </div>
                <div className="detail-challenge-col">
                  <span className="mono-label">Resolution</span>
                  <p>{item.resolution}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="lab-lessons-heading" className="page-section">
        <div className="swiss-grid detail-split-grid">
          <div className="detail-split-label">
            <p className="eyebrow">Lessons learned</p>
            <h2 id="lab-lessons-heading">Key technical takeaways.</h2>
          </div>
          <div className="card detail-split-body">
            <ul className="detail-bullet-list">
              {lab.lessonsLearned.map((lesson) => (
                <li key={lesson}>{lesson}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="evidence-heading" className="page-section band">
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">Screenshots / evidence</p>
            <h2 id="evidence-heading">Lab captures and verification proof.</h2>
          </header>
          <div className="lab-evidence-grid">
            {lab.evidence.map((item) => (
              <figure className="card lab-evidence-card" key={item.caption}>
                <div className="detail-feature-media">
                  <img
                    alt={item.imageAlt}
                    decoding="async"
                    loading="lazy"
                    src={item.image}
                  />
                </div>
                <figcaption>{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {otherLabs.length > 0 && (
        <section aria-labelledby="more-labs-heading" className="page-section">
          <div className="swiss-grid">
            <div className="project-section-heading">
              <header className="section-heading">
                <p className="eyebrow">More labs</p>
                <h2 id="more-labs-heading">Continue exploring labs.</h2>
              </header>
              <Link className="text-link" to="/labs">
                All Labs <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="labs-more-grid">
              {otherLabs.map((item) => (
                <article className="card lab-more-card" key={item.id}>
                  <span className="mono-label">{item.groupLabel}</span>
                  <h3>
                    <Link className="project-title-link" to={`/labs/${item.id}`}>
                      {item.title}
                    </Link>
                  </h3>
                  <p>{item.highlights.join(' · ')}</p>
                  <Link className="text-link" to={`/labs/${item.id}`}>
                    View Lab <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
