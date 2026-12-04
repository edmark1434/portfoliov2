'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import SectionHeading from '@/components/ui/section-heading'
import { usePortfolioData } from '@/context/portfolio-data'
import { currentlyLearning, type LabFilter } from '@/data/labs'

const filterOptions: LabFilter[] = [
  'All Labs',
  'Networking',
  'Linux',
  'Systems',
  'Security',
]

export default function LabsPage() {
  const { labs } = usePortfolioData()
  const [activeFilter, setActiveFilter] = useState<LabFilter>('All Labs')

  const visibleLabs =
    activeFilter === 'All Labs'
      ? labs
      : labs.filter((lab) => lab.filters.includes(activeFilter))

  return (
    <main className="labs-page">
      <section aria-labelledby="labs-page-heading" className="page-section">
        <div className="swiss-grid skills-hero-grid">
          <div className="skills-hero-copy">
            <p className="eyebrow">Labs & technical learning</p>
            <h1 className="page-heading" id="labs-page-heading">
              Labs & technical learning.
            </h1>
            <p className="page-intro">
              Hands-on experiments, troubleshooting, and learning projects across
              networking, Linux, systems administration, and security monitoring.
            </p>
          </div>

          <div
            aria-label="Filter labs by topic"
            className="skills-filter-bar"
            role="group"
          >
            {filterOptions.map((option) => (
              <button
                aria-pressed={activeFilter === option}
                className={`filter-chip${activeFilter === option ? ' is-active' : ''}`}
                key={option}
                onClick={() => setActiveFilter(option)}
                type="button"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="labs-list-heading" className="page-section band">
        <div className="swiss-grid">
          <header className="section-heading">
            <p className="eyebrow">Hands-on labs</p>
            <h2 id="labs-list-heading">Documented experiments.</h2>
            <p className="section-description">
              Each lab documents the objective, environment, configuration, testing,
              troubleshooting, and lessons learned. Only completed labs belong here.
            </p>
          </header>

          <div aria-live="polite" className="labs-list-wrap">
            {visibleLabs.map((lab) => (
              <article className="card lab-entry-card" key={lab.id}>
                <div className="lab-entry-meta">
                  <span className="eyebrow">{lab.groupLabel}</span>
                  <span className="mono-label">LAB {lab.number}</span>
                </div>

                <div className="lab-entry-body">
                  <div>
                    <h3 className="lab-entry-title">
                      <Link className="project-title-link" to={`/labs/${lab.id}`}>
                        {lab.title}
                      </Link>
                    </h3>
                    <p className="lab-entry-highlights">
                      {lab.highlights.join(' · ')}
                    </p>
                    <p className="lab-entry-summary">{lab.summary}</p>
                  </div>

                  <div className="lab-entry-action">
                    <Link className="button button--sm" to={`/labs/${lab.id}`}>
                      View Lab <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="learning-heading" className="page-section">
        <div className="swiss-grid">
          <SectionHeading
            description="Topics I am actively practicing through virtual labs, documentation, and hands-on troubleshooting."
            eyebrow="Currently learning"
            id="learning-heading"
            title="Active study areas."
          />

          <ul className="learning-grid">
            {currentlyLearning.map((item) => (
              <li className="card learning-card" key={item.topic}>
                <span aria-hidden="true" className="mono-label">{item.index}</span>
                <h3>{item.topic}</h3>
                <p>{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
