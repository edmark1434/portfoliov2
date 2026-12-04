import { Link } from 'react-router-dom'
import ProjectGallery from '@/components/work/project-gallery'

export default function WorkPage() {
  return (
    <main className="projects-page">
      <section aria-labelledby="projects-page-heading" className="page-section">
        <div className="swiss-grid projects-hero-grid">
          <header className="section-heading">
            <p className="eyebrow">My projects</p>
            <h1 className="page-heading" id="projects-page-heading">
              My projects.
            </h1>
            <p className="page-intro">
              Real applications, experiments, and technical work across web
              development, backend APIs, IT support, networking, and security labs.
            </p>
          </header>

          <div className="projects-content">
            <ProjectGallery />
          </div>
        </div>
      </section>

      <section aria-labelledby="projects-cta-heading" className="page-section band">
        <div className="swiss-grid projects-cta-grid">
          <div className="projects-cta-copy">
            <p className="eyebrow">Let’s connect</p>
            <h2 id="projects-cta-heading">Have a project in mind? Let’s connect.</h2>
            <p className="section-description">
              I’m open to technical roles, collaborations, and interesting engineering
              problems.
            </p>
          </div>
          <div className="projects-cta-actions">
            <Link className="button" to="/contact">
              Get in Touch <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
