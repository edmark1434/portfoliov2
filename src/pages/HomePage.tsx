import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Cpu,
  Download,
  FolderKanban,
  Layers,
  MessageSquare,
  Terminal,
} from 'lucide-react'
import CertificateDetailModal from '@/components/certificates/certificate-detail-modal'
import TechLogoLoop from '@/components/home/tech-logo-loop'
import { usePortfolioData } from '@/context/portfolio-data'
import {
  getCertificateYear,
  getCredentialStatus,
  type CertificateRecord,
} from '@/data/certificates'

const FALLBACK_SKILLS = [
  'Node.js',
  'TypeScript',
  'React',
  'PostgreSQL',
  'Linux',
  'VLAN & Routing',
  'Docker',
  'IT Support',
]

export default function HomePage() {
  const {
    articles,
    certificates,
    education,
    experiences,
    labs,
    profile,
    projects,
    settings,
    skills,
  } = usePortfolioData()
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null)

  const featuredProject =
    projects.find((project) => project.featured) ?? projects[0] ?? null
  const compactProjects = projects.slice(0, 3)
  const compactLabs = labs.slice(0, 3)
  const compactSkills =
    skills.length > 0
      ? skills.slice(0, 8).map((skill) => skill.name)
      : FALLBACK_SKILLS

  const careerRows = [
    ...experiences.slice(0, 3).map((item) => ({
      id: item.id,
      title: item.position,
      subtitle: item.organization,
      meta: item.period || item.employmentType,
    })),
    ...education.slice(0, 1).map((item) => ({
      id: item.id,
      title: item.degree,
      subtitle: item.institution,
      meta: item.period,
    })),
  ].slice(0, 4)

  const featuredCertificates = [...certificates]
    .filter((cert) => cert.isPublished)
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.sortOrder - b.sortOrder)
    .slice(0, 2)

  const recentArticles = articles.slice(0, 2)

  const lanyardPhotoUrl =
    settings.lanyardPhotoUrl === '/art/portrait-placeholder.svg'
      ? ''
      : settings.lanyardPhotoUrl
  const identityPhotoUrl =
    lanyardPhotoUrl || profile.photoUrl || '/art/portrait-placeholder.svg'
  const handle = `@${profile.firstName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'edmark'}`

  return (
    <main className="bento-home">
      {/* Subtle Geometric Line Accent in Canvas */}
      <div aria-hidden="true" className="bento-canvas-rings" />

      {/* Top Hero Header Row */}
      <header className="bento-hero-bar">
        <div className="bento-hero-copy">
          <h1 className="bento-hero-title">
            {settings.heroTitle || profile.headline}
          </h1>
          <p className="bento-hero-subtitle">
            {settings.heroDescription || profile.shortIntroduction}
          </p>
        </div>

        <div className="bento-hero-actions">
          <Link className="bento-pill-btn" to="/contact">
            <MessageSquare aria-hidden="true" size={15} />
            <span>Contact / Hire Me</span>
          </Link>
          {profile.resumeFileUrl ? (
            <a
              className="bento-pill-btn bento-pill-btn--ghost"
              download={profile.resumeFileName || true}
              href={profile.resumeFileUrl}
            >
              <Download aria-hidden="true" size={15} />
              <span>Download Resume</span>
            </a>
          ) : (
            <button
              className="bento-pill-btn bento-pill-btn--ghost"
              disabled
              title="Upload a resume PDF in Admin Profile to enable direct download."
              type="button"
            >
              <Download aria-hidden="true" size={15} />
              <span>Download Resume</span>
            </button>
          )}
        </div>
      </header>

      {/* Daily Drivers / Tools Strip */}
      <section aria-label="Tools and technologies" className="bento-drivers-strip">
        <div className="bento-drivers-label">
          <span className="bento-drivers-kicker">Daily Drivers</span>
          <strong>Tools I work with</strong>
        </div>
        <div className="bento-drivers-track">
          <TechLogoLoop variant="bento" />
        </div>
      </section>

      {/* Asymmetric Single-Viewport Bento Grid */}
      <section aria-label="Portfolio overview" className="bento-frame">
        <div className="bento-grid">
          {/* 1. Tall Identity Card (Spans 2 rows on desktop) */}
          <article className="bento-card bento-card--identity">
            <div className="bento-identity-top">
              <span className="bento-status-pill">
                <span aria-hidden="true" className="bento-status-dot" />
                <span>{profile.availability || 'Available for opportunities'}</span>
              </span>
            </div>

            <div className="bento-identity-photo-wrap">
              <img
                alt={profile.fullName}
                className="bento-identity-photo"
                src={identityPhotoUrl}
              />
              <span aria-hidden="true" className="bento-identity-verified">
                <BadgeCheck size={16} />
              </span>
            </div>

            <div className="bento-identity-text">
              <span className="bento-identity-greeting">Hi, I’m</span>
              <h2 className="bento-identity-name">{profile.fullName}</h2>
              <p className="bento-identity-role">{profile.professionalTitle}</p>
              <p className="bento-identity-bio">{profile.aboutMe}</p>
            </div>

            <div className="bento-identity-footer">
              <Link className="bento-inline-link" to="/about">
                <span>Full story</span>
                <ArrowUpRight aria-hidden="true" size={14} />
              </Link>
              <span className="bento-handle-tag">{handle}</span>
            </div>
          </article>

          {/* 2. Wide Projects Card (Spans 2 columns on desktop) */}
          <article className="bento-card bento-card--projects">
            <div className="bento-projects-layout">
              <div className="bento-projects-info">
                <div className="bento-card-header">
                  <div className="bento-card-title-group">
                    <span className="bento-icon-tile bento-icon-tile--projects" aria-hidden="true">
                      <FolderKanban size={16} />
                    </span>
                    <div>
                      <h2 className="bento-card-title">
                        Projects{' '}
                        <span className="bento-count-chip">{projects.length}</span>
                      </h2>
                    </div>
                  </div>
                  <Link className="bento-card-more" to="/projects">
                    View all <ArrowUpRight aria-hidden="true" size={13} />
                  </Link>
                </div>

                <p className="bento-card-desc">
                  Production apps, APIs, and systems built to solve real problems. Click any project for full architecture and code details.
                </p>

                <ul className="bento-project-list">
                  {compactProjects.map((project) => (
                    <li key={project.id}>
                      <Link
                        className="bento-project-row"
                        to={`/projects/${project.id}`}
                      >
                        <div className="bento-project-row-copy">
                          <strong>{project.title}</strong>
                          <span>{project.filter}</span>
                        </div>
                        <ArrowUpRight aria-hidden="true" size={14} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {featuredProject && (
                <Link
                  aria-label={`Inspect featured project ${featuredProject.title}`}
                  className="bento-featured-preview"
                  to={`/projects/${featuredProject.id}`}
                >
                  <div className="bento-browser-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span className="bento-browser-label">Featured Case Study</span>
                  </div>
                  <div className="bento-featured-media">
                    <img
                      alt={featuredProject.imageAlt}
                      src={featuredProject.image}
                    />
                    <div className="bento-featured-overlay">
                      <span className="bento-featured-tag">
                        {featuredProject.category}
                      </span>
                      <strong>{featuredProject.title}</strong>
                      <p>{featuredProject.summary}</p>
                    </div>
                  </div>
                </Link>
              )}
            </div>
          </article>

          {/* 3. Labs & Systems Card */}
          <article className="bento-card bento-card--labs">
            <div className="bento-card-header">
              <div className="bento-card-title-group">
                <span className="bento-icon-tile bento-icon-tile--labs" aria-hidden="true">
                  <Terminal size={16} />
                </span>
                <h2 className="bento-card-title">Labs & Systems</h2>
              </div>
              <Link className="bento-card-more" to="/labs">
                All labs <ArrowUpRight aria-hidden="true" size={13} />
              </Link>
            </div>

            <p className="bento-card-desc">
              Hands-on networking topologies, Linux setups, and troubleshooting notes.
            </p>

            {compactLabs.length > 0 ? (
              <div className="bento-pill-stack">
                {compactLabs.map((lab) => (
                  <Link
                    className="bento-lab-chip"
                    key={lab.id}
                    to={`/labs/${lab.id}`}
                  >
                    <span aria-hidden="true" className="bento-lab-dot" />
                    <span className="bento-lab-chip-title">{lab.title}</span>
                    <span className="bento-lab-chip-cat">{lab.groupLabel}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <Link className="bento-empty-cta" to="/labs">
                Explore technical labs <ArrowUpRight aria-hidden="true" size={13} />
              </Link>
            )}
          </article>

          {/* 4. Core Focus & Skills Card */}
          <article className="bento-card bento-card--focus">
            <div className="bento-card-header">
              <div className="bento-card-title-group">
                <span className="bento-icon-tile bento-icon-tile--skills" aria-hidden="true">
                  <Cpu size={16} />
                </span>
                <h2 className="bento-card-title">Focus & Skills</h2>
              </div>
              <Link className="bento-card-more" to="/skills">
                Full matrix <ArrowUpRight aria-hidden="true" size={13} />
              </Link>
            </div>

            <p className="bento-card-desc">
              Practical full-stack engineering, IT support, and reliable infrastructure.
            </p>

            <div className="bento-skill-cloud">
              {compactSkills.map((skillName) => (
                <Link className="bento-skill-chip" key={skillName} to="/skills">
                  {skillName}
                </Link>
              ))}
            </div>

            <Link className="bento-focus-badge" to="/skills">
              Software · IT Support · Systems
            </Link>
          </article>

          {/* 5. Experience & Education Numbered List Card */}
          <article className="bento-card bento-card--experience">
            <div className="bento-card-header">
              <div className="bento-card-title-group">
                <span className="bento-icon-tile bento-icon-tile--experience" aria-hidden="true">
                  <Layers size={16} />
                </span>
                <h2 className="bento-card-title">Experience</h2>
              </div>
              <Link className="bento-card-more" to="/experience">
                Timeline <ArrowUpRight aria-hidden="true" size={13} />
              </Link>
            </div>

            <p className="bento-card-desc">
              Internships, freelance work, and academic foundation.
            </p>

            <ol className="bento-numbered-list">
              {careerRows.map((row, index) => (
                <li key={row.id}>
                  <Link className="bento-numbered-row" to="/experience">
                    <span className="bento-numbered-icon">
                      <Briefcase aria-hidden="true" size={13} />
                    </span>
                    <span className="bento-numbered-copy">
                      <strong>{row.title}</strong>
                      <small>{row.subtitle}</small>
                    </span>
                    <span className="bento-numbered-index">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </article>

          {/* 6. Certificates & Notes Card */}
          <article className="bento-card bento-card--credentials">
            <div className="bento-card-header">
              <div className="bento-card-title-group">
                <span className="bento-icon-tile bento-icon-tile--credentials" aria-hidden="true">
                  {featuredCertificates.length > 0 ? (
                    <Award size={16} />
                  ) : (
                    <BookOpen size={16} />
                  )}
                </span>
                <h2 className="bento-card-title">
                  {featuredCertificates.length > 0 ? 'Certificates' : 'Articles'}
                </h2>
              </div>
              <Link
                className="bento-card-more"
                to={featuredCertificates.length > 0 ? '/certificates' : '/blog'}
              >
                View all <ArrowUpRight aria-hidden="true" size={13} />
              </Link>
            </div>

            <p className="bento-card-desc">
              {featuredCertificates.length > 0
                ? 'Verified credentials — click any badge to inspect details.'
                : 'Technical write-ups and troubleshooting reflections.'}
            </p>

            {featuredCertificates.length > 0 ? (
              <div className="bento-cert-list">
                {featuredCertificates.map((cert) => {
                  const status = getCredentialStatus(cert)
                  return (
                    <button
                      className="bento-cert-item"
                      key={cert.id}
                      onClick={() => setSelectedCert(cert)}
                      type="button"
                    >
                      <div className="bento-cert-item-top">
                        <span className="bento-cert-cat">{cert.category}</span>
                        <span
                          className={`bento-cert-badge${status === 'Verified' ? ' is-verified' : ''}`}
                        >
                          {status}
                        </span>
                      </div>
                      <strong className="bento-cert-title">{cert.title}</strong>
                      <span className="bento-cert-issuer">
                        {cert.issuer} · {getCertificateYear(cert.issueDate)}
                      </span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="bento-cert-list">
                {recentArticles.map((article) => (
                  <Link
                    className="bento-cert-item"
                    key={article.id}
                    to={`/blog/${article.slug}`}
                  >
                    <div className="bento-cert-item-top">
                      <span className="bento-cert-cat">{article.category}</span>
                      <span className="bento-cert-badge">
                        {article.readingTime}
                      </span>
                    </div>
                    <strong className="bento-cert-title">{article.title}</strong>
                    <span className="bento-cert-issuer">{article.excerpt}</span>
                  </Link>
                ))}
              </div>
            )}
          </article>
        </div>
      </section>

      <CertificateDetailModal
        certificate={selectedCert}
        onClose={() => setSelectedCert(null)}
      />
    </main>
  )
}
