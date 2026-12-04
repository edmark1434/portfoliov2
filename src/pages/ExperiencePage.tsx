import { Link } from 'react-router-dom'
import SectionHeading from '@/components/ui/section-heading'
import { usePortfolioData } from '@/context/portfolio-data'

export default function ExperiencePage() {
  const { experiences, education, profile } = usePortfolioData()

  const workExperience = experiences.filter(
    (entry) => entry.employmentType !== 'Project',
  )
  const leadershipExperience = experiences.filter(
    (entry) => entry.employmentType === 'Project',
  )

  return (
    <main className="experience-page">
      <section aria-labelledby="experience-page-heading" className="page-section">
        <div className="swiss-grid experience-hero-grid">
          <header className="section-heading">
            <p className="eyebrow">Experience</p>
            <h1 className="page-heading" id="experience-page-heading">
              Experience.
            </h1>
            <p className="page-intro">
              My professional experience, responsibilities, and activities—focused on
              what I was responsible for, the tools I used, and the problems I helped
              solve.
            </p>
          </header>
        </div>
      </section>

      <section aria-labelledby="work-experience-heading" className="page-section band">
        <div className="swiss-grid">
          <SectionHeading
            eyebrow="Professional & freelance"
            id="work-experience-heading"
            title="Hands-on roles."
          />

          <ol className="exp-timeline">
            {(workExperience.length > 0 ? workExperience : experiences).map((entry) => (
              <li className="exp-row" key={entry.id}>
                <div className="exp-period-col">
                  <span className="exp-period">{entry.period}</span>
                </div>
                <article className="card exp-card">
                  <header className="exp-card-header">
                    <h3>{entry.position}</h3>
                    <p className="exp-org">
                      {entry.organization}
                      {entry.location ? ` · ${entry.location}` : ''}
                    </p>
                  </header>

                  {entry.responsibilities.length > 0 && (
                    <div className="exp-section-block">
                      <span className="mono-label">Responsibilities</span>
                      <ul className="detail-bullet-list">
                        {entry.responsibilities.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <dl className="exp-meta-grid">
                    {entry.technologies.length > 0 && (
                      <div>
                        <dt className="mono-label">Tools & technologies</dt>
                        <dd>{entry.technologies.join(', ')}</dd>
                      </div>
                    )}
                    {entry.description && (
                      <div>
                        <dt className="mono-label">Contribution & impact</dt>
                        <dd>{entry.description}</dd>
                      </div>
                    )}
                    {entry.achievements.length > 0 && (
                      <div>
                        <dt className="mono-label">Key achievements</dt>
                        <dd>{entry.achievements.join(' ')}</dd>
                      </div>
                    )}
                  </dl>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {leadershipExperience.length > 0 && (
        <section aria-labelledby="leadership-heading" className="page-section">
          <div className="swiss-grid">
            <SectionHeading
              eyebrow="Project & leadership experience"
              id="leadership-heading"
              title="Leading technical delivery."
            />

            {leadershipExperience.map((entry) => (
              <div className="exp-row exp-row-full" key={entry.id}>
                <div className="exp-period-col">
                  <span className="exp-period">{entry.period || 'Project'}</span>
                </div>
                <article className="card exp-card">
                  <header className="exp-card-header">
                    <h3>{entry.position}</h3>
                    <p className="exp-org">{entry.organization}</p>
                  </header>

                  <p className="exp-summary">{entry.description}</p>

                  <div className="exp-card-footer">
                    <Link className="text-link" to="/projects">
                      Explore Related Projects <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="education-heading" className="page-section band">
        <div className="swiss-grid detail-split-grid">
          <div className="detail-split-label">
            <p className="eyebrow">Education</p>
            <h2 id="education-heading">Academic background.</h2>
          </div>
          <div className="detail-split-body" style={{ display: 'grid', gap: '1.5rem' }}>
            {education.map((edu) => (
              <article className="card education-card" key={edu.id}>
                <span className="mono-label">
                  {edu.period ? `Degree · ${edu.period}` : 'Degree'}
                </span>
                <h3>{edu.institution}</h3>
                <p className="education-degree">{edu.degree}</p>
                {edu.description && (
                  <p className="education-focus">{edu.description}</p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="resume-cta-heading" className="page-section">
        <div className="swiss-grid projects-cta-grid">
          <div className="projects-cta-copy">
            <p className="eyebrow">Curriculum vitae</p>
            <h2 id="resume-cta-heading">Want a copy of my resume?</h2>
            <p className="section-description" id="experience-resume-note">
              {profile.resumeFileUrl
                ? 'Download the latest PDF copy of my resume directly, or reach out to discuss opportunities.'
                : 'Resume PDF not added yet. Upload one in Admin Profile or add public/resume.pdf to enable direct download.'}
            </p>
          </div>
          <div className="projects-cta-actions exp-cta-actions">
            {profile.resumeFileUrl ? (
              <a
                className="button"
                download={profile.resumeFileName || true}
                href={profile.resumeFileUrl}
              >
                Download Resume
              </a>
            ) : (
              <button
                aria-describedby="experience-resume-note"
                className="button"
                disabled
                title="Add a resume PDF in Admin Profile to enable this download."
                type="button"
              >
                Download Resume
              </button>
            )}
            <Link className="button button--outline" to="/contact">
              Contact Me <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
