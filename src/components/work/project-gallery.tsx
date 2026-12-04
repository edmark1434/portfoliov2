'use client'

import { useState } from 'react'
import ProjectCard from '@/components/work/project-card'
import { usePortfolioData } from '@/context/portfolio-data'
import type { ProjectFilter } from '@/data/projects'

const filters: ProjectFilter[] = [
  'All',
  'Web',
  'Backend',
  'Systems',
  'Networking',
  'Security',
]

export default function ProjectGallery({
  showFilters = true,
}: {
  showFilters?: boolean
}) {
  const { projects } = usePortfolioData()
  const [activeFilter, setActiveFilter] = useState<ProjectFilter>('All')
  const [query, setQuery] = useState('')

  const normalizedQuery = query.trim().toLowerCase()

  const visibleProjects = showFilters
    ? projects.filter((project) => {
        const matchesFilter =
          activeFilter === 'All' || project.filter === activeFilter
        const matchesQuery =
          !normalizedQuery ||
          project.title.toLowerCase().includes(normalizedQuery) ||
          project.summary.toLowerCase().includes(normalizedQuery) ||
          project.category.toLowerCase().includes(normalizedQuery) ||
          project.techStack.some((tech) =>
            tech.toLowerCase().includes(normalizedQuery),
          )
        return matchesFilter && matchesQuery
      })
    : projects.filter((project) => project.featured)

  return (
    <>
      {showFilters && (
        <div className="project-controls">
          <div className="project-search-wrap">
            <label className="sr-only" htmlFor="project-search">
              Search projects
            </label>
            <input
              className="project-search-input"
              id="project-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects by name, topic, or tech stack..."
              type="search"
              value={query}
            />
          </div>

          <div
            aria-label="Filter projects by category"
            className="project-filters"
            role="group"
          >
            {filters.map((filter) => (
              <button
                aria-pressed={activeFilter === filter}
                className={`filter-chip${activeFilter === filter ? ' is-active' : ''}`}
                key={filter}
                onClick={() => setActiveFilter(filter)}
                type="button"
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      )}

      {visibleProjects.length > 0 ? (
        <div
          aria-live="polite"
          aria-relevant="additions removals"
          className={`project-grid${showFilters ? '' : ' project-grid-featured'}`}
        >
          {visibleProjects.map((project) => (
            <ProjectCard
              compact={!showFilters}
              key={project.id}
              project={project}
            />
          ))}
        </div>
      ) : (
        <div className="card project-empty" role="status">
          <p>No projects match “{query}”. Try another keyword or reset the filter.</p>
          <button
            className="button button--outline button--sm"
            onClick={() => {
              setQuery('')
              setActiveFilter('All')
            }}
            type="button"
          >
            Reset filters
          </button>
        </div>
      )}
    </>
  )
}
