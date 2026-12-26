import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import ProjectCard from '@/components/work/project-card'
import { usePortfolioData } from '@/context/portfolio-data'

type DetailSection = {
  id: string
  labelledBy: string
  content: ReactNode
}

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const { projects, getProjectBySlug } = usePortfolioData()
  const project = getProjectBySlug(slug)

  if (!project) {
    return (
      <main className="page-wrap page-hero">
        <p className="eyebrow">Project not found</p>
        <h1 className="page-heading">That project isn’t here.</h1>
        <p className="page-intro">
          The project you’re looking for may have been moved or renamed.
        </p>
        <div className="hero-actions">
          <Link className="button" to="/projects">
            ← Back to Projects
          </Link>
        </div>
      </main>
    )
  }

  const relatedProjects = projects
    .filter((item) => item.id !== project.id)
    .slice(0, 3)

  const sections: DetailSection[] = []

  const overviewCards = [
    {
      label: '01 · What',
      heading: 'What is the project?',
      text: project.overview.what,
    },
    {
      label: '02 · Why',
      heading: 'Why was it created?',
      text: project.overview.why,
    },
    {
      label: '03 · Who',
      heading: 'Who is it for?',
      text: project.overview.who,
    },
  ].filter((card) => Boolean(card.text?.trim()))

  if (overviewCards.length > 0) {
    sections.push({
      id: 'overview',
      labelledBy: 'overview-heading',
      content: (
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">Project overview</p>
            <h2 id="overview-heading">Context and purpose.</h2>
          </header>
          <div className="detail-overview-grid">
            {overviewCards.map((card) => (
              <article className="card" key={card.label}>
                <span className="mono-label">{card.label}</span>
                <h3>{card.heading}</h3>
                <p>{card.text}</p>
              </article>
            ))}
          </div>
        </div>
      ),
    })
  }

  if (project.problem?.trim()) {
    sections.push({
      id: 'problem',
      labelledBy: 'problem-heading',
      content: (
        <div className="swiss-grid detail-split-grid">
          <div className="detail-split-label">
            <p className="eyebrow">The problem</p>
            <h2 id="problem-heading">What we needed to solve.</h2>
          </div>
          <div className="card detail-split-body">
            <p>{project.problem}</p>
          </div>
        </div>
      ),
    })
  }

  if (project.solution?.trim()) {
    sections.push({
      id: 'solution',
      labelledBy: 'solution-heading',
      content: (
        <div className="swiss-grid detail-split-grid">
          <div className="detail-split-label">
            <p className="eyebrow">The solution</p>
            <h2 id="solution-heading">How it addresses the problem.</h2>
          </div>
          <div className="card detail-split-body">
            <p>{project.solution}</p>
          </div>
        </div>
      ),
    })
  }

  if (project.role.title?.trim() || project.role.contributions.length > 0) {
    sections.push({
      id: 'role',
      labelledBy: 'role-heading',
      content: (
        <div className="swiss-grid detail-split-grid">
          <div className="detail-split-label">
            <p className="eyebrow">My role</p>
            <h2 id="role-heading">{project.role.title || 'Project Role'}</h2>
          </div>
          <div className="card detail-split-body">
            <span className="mono-label">Key contributions</span>
            <ul className="detail-bullet-list">
              {project.role.contributions.map((item, idx) => (
                <li key={`${item}-${idx}`}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      ),
    })
  }

  if (project.stackGroups.length > 0) {
    sections.push({
      id: 'stack',
      labelledBy: 'stack-heading',
      content: (
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">Technology stack</p>
            <h2 id="stack-heading">Tools and systems used.</h2>
          </header>
          <div className="detail-stack-grid">
            {project.stackGroups.map((group, groupIndex) => (
              <div
                className="card detail-stack-card"
                key={`${group.group}-${groupIndex}`}
              >
                <span className="mono-label">{group.group}</span>
                <ul className="detail-stack-list">
                  {group.items.map((item, itemIndex) => (
                    <li key={`${item}-${itemIndex}`}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ),
    })
  }

  if (project.architecture) {
    const architecture = project.architecture
    sections.push({
      id: 'architecture',
      labelledBy: 'architecture-heading',
      content: (
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">System architecture</p>
            <h2 id="architecture-heading">How the layers connect.</h2>
            {architecture.summary && (
              <p className="section-description">{architecture.summary}</p>
            )}
          </header>
          {architecture.image && (
            <div className="detail-cover">
              <img
                alt={`${project.title} system architecture diagram`}
                decoding="async"
                loading="lazy"
                src={architecture.image}
              />
            </div>
          )}
          {architecture.layers.length > 0 && (
            <div
              aria-label={`${project.title} system architecture diagram`}
              className="architecture-diagram"
              role="region"
            >
              {architecture.layers.map((layer, index) => (
                <div
                  className="architecture-layer-wrap"
                  key={`${layer.label}-${index}`}
                >
                  <div className="card architecture-layer">
                    <span className="mono-label">
                      0{index + 1} · {layer.label}
                    </span>
                    <div className="architecture-nodes">
                      {layer.nodes.map((node, nodeIndex) => (
                        <div
                          className="architecture-node"
                          key={`${node}-${nodeIndex}`}
                        >
                          {node}
                        </div>
                      ))}
                    </div>
                  </div>
                  {index < architecture.layers.length - 1 && (
                    <div aria-hidden="true" className="architecture-arrow">
                      ↓
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    })
  }

  if (project.features && project.features.length > 0) {
    const features = project.features
    sections.push({
      id: 'features',
      labelledBy: 'features-heading',
      content: (
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">Key features</p>
            <h2 id="features-heading">Screenshots and walkthroughs.</h2>
          </header>
          <div className="detail-features-grid">
            {features.map((feature, index) => (
              <article
                className="card detail-feature-card"
                key={`${feature.title}-${index}`}
              >
                {feature.image && (
                  <div className="detail-feature-media">
                    <img
                      alt={feature.imageAlt}
                      decoding="async"
                      loading="lazy"
                      src={feature.image}
                    />
                  </div>
                )}
                <span className="mono-label">Feature 0{index + 1}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      ),
    })
  }

  if (project.challenges && project.challenges.length > 0) {
    const challenges = project.challenges
    sections.push({
      id: 'challenges',
      labelledBy: 'challenges-heading',
      content: (
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">Challenges & solutions</p>
            <h2 id="challenges-heading">What was difficult and how I approached it.</h2>
          </header>
          <div className="detail-challenges-list">
            {challenges.map((item, index) => (
              <article
                className="card detail-challenge-card"
                key={`${item.challenge}-${index}`}
              >
                <div className="detail-challenge-col">
                  <span className="mono-label">Challenge 0{index + 1}</span>
                  <h3>{item.challenge}</h3>
                </div>
                <div className="detail-challenge-col">
                  <span className="mono-label">Approach & solution</span>
                  <p>{item.solution}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      ),
    })
  }

  if (project.lessons.length > 0) {
    sections.push({
      id: 'lessons',
      labelledBy: 'lessons-heading',
      content: (
        <div className="swiss-grid detail-split-grid">
          <div className="detail-split-label">
            <p className="eyebrow">What I learned</p>
            <h2 id="lessons-heading">Technical and teamwork lessons.</h2>
          </div>
          <div className="card detail-split-body">
            <ul className="detail-bullet-list">
              {project.lessons.map((lesson, idx) => (
                <li key={`${lesson}-${idx}`}>{lesson}</li>
              ))}
            </ul>
          </div>
        </div>
      ),
    })
  }

  sections.push({
    id: 'more-projects',
    labelledBy: 'more-projects-heading',
    content: (
      <div className="swiss-grid">
        <div className="project-section-heading">
          <header className="section-heading">
            <p className="eyebrow">More projects</p>
            <h2 id="more-projects-heading">Continue exploring.</h2>
          </header>
          <Link className="text-link" to="/projects">
            All Projects <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="projects-content">
          <div className="project-grid project-grid-featured">
            {relatedProjects.map((item) => (
              <ProjectCard compact key={item.id} project={item} />
            ))}
          </div>
        </div>
      </div>
    ),
  })

  return (
    <main className="project-detail-page">
      <div className="detail-back-bar">
        <div className="swiss-container">
          <Link className="text-link" to="/projects">
            <span aria-hidden="true">←</span> Back to Projects
          </Link>
        </div>
      </div>

      <section aria-labelledby="project-detail-heading" className="page-section">
        <div className="swiss-grid detail-hero-grid">
          <header className="detail-hero-header">
            <p className="eyebrow">
              Project {project.number} · {project.category}
            </p>
            <h1 className="page-heading" id="project-detail-heading">
              {project.title}
            </h1>
            <p className="page-intro">{project.subtitle}</p>
          </header>

          <div className="detail-cover">
            <img
              alt={project.imageAlt}
              decoding="async"
              fetchPriority="high"
              src={project.image}
            />
          </div>

          <div className="detail-hero-actions">
            {project.demoUrl && (
              <a
                className="button"
                href={project.demoUrl}
                rel="noreferrer"
                target="_blank"
              >
                Live Demo <span aria-hidden="true">↗</span>
              </a>
            )}
            {project.githubUrl && (
              <a
                className="button button--outline"
                href={project.githubUrl}
                rel="noreferrer"
                target="_blank"
              >
                Repository <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
      </section>

      {sections.map((section, index) => (
        <section
          aria-labelledby={section.labelledBy}
          className={`page-section${index % 2 === 0 ? ' band' : ''}`}
          id={section.id}
          key={section.id}
        >
          {section.content}
        </section>
      ))}
    </main>
  )
}
