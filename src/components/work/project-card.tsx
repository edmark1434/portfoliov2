import { Link } from 'react-router-dom'
import type { Project } from '@/data/projects'

export default function ProjectCard({
  project,
  compact = false,
}: {
  project: Project
  compact?: boolean
}) {
  const detailPath = `/projects/${project.id}`

  return (
    <article className="card project-card" id={project.id}>
      <Link
        aria-label={`View ${project.title} project details`}
        className="project-art"
        to={detailPath}
      >
        <img
          alt={project.imageAlt}
          decoding="async"
          loading="lazy"
          src={project.image}
        />
      </Link>

      <div className="project-meta">
        <p className="project-category">{project.category}</p>
        <span className="project-number">PROJECT {project.number}</span>
      </div>

      <h3 className="project-title">
        <Link className="project-title-link" to={detailPath}>
          {project.title}
        </Link>
      </h3>
      <p className="project-outcome">{project.summary}</p>

      <ul aria-label={`${project.title} tech stack`} className="project-stack">
        {project.techStack.map((tech) => (
          <li className="project-stack-item" key={tech}>
            {tech}
          </li>
        ))}
      </ul>

      {!compact && (
        <div className="project-card-actions">
          <Link className="button button--sm" to={detailPath}>
            Details <span aria-hidden="true">→</span>
          </Link>
          {project.githubUrl && (
            <a
              className="button button--outline button--sm"
              href={project.githubUrl}
              rel="noreferrer"
              target="_blank"
            >
              GitHub <span aria-hidden="true">↗</span>
            </a>
          )}
          {project.demoUrl && (
            <a
              className="button button--outline button--sm"
              href={project.demoUrl}
              rel="noreferrer"
              target="_blank"
            >
              Demo <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      )}
    </article>
  )
}
