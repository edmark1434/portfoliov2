'use client'

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CertificateDetailModal from '@/components/certificates/certificate-detail-modal'
import {
  RevealSection,
  StaggerGroup,
  StaggerItem,
} from '@/components/ui/motion-primitives'
import SectionHeading from '@/components/ui/section-heading'
import { usePortfolioData } from '@/context/portfolio-data'
import {
  academicAchievements,
  CERTIFICATE_CATEGORIES,
  formatCertificateDate,
  getCredentialStatus,
  isValidVerificationUrl,
  learningAndTraining,
  type CertificateFilter,
  type CertificateRecord,
} from '@/data/certificates'

const FILTER_OPTIONS: CertificateFilter[] = ['All', ...CERTIFICATE_CATEGORIES]

function CertificateCard({
  cert,
  onSelect,
}: {
  cert: CertificateRecord
  onSelect: (cert: CertificateRecord) => void
}) {
  const status = getCredentialStatus(cert)
  const hasValidUrl = isValidVerificationUrl(cert.verificationUrl)

  return (
    <article className="card cert-card">
      <button
        aria-label={`Preview ${cert.title}`}
        className="cert-card-thumb"
        onClick={() => onSelect(cert)}
        type="button"
      >
        <img
          alt={`${cert.title} certificate preview`}
          decoding="async"
          loading="lazy"
          src={cert.previewUrl || '/art/certificate-default.svg'}
        />
      </button>

      <div className="cert-card-meta">
        <span className="mono-label">{cert.category}</span>
        <span
          className={`cert-status-badge${status === 'Verified' ? ' is-verified' : ''}`}
        >
          {status}
        </span>
      </div>

      <h3 className="cert-card-title">{cert.title}</h3>
      <p className="cert-card-issuer">
        {cert.issuer} · {formatCertificateDate(cert.issueDate)}
      </p>

      {cert.description && (
        <p className="cert-card-desc">{cert.description}</p>
      )}

      <div className="cert-card-actions">
        <button
          className="button button--sm"
          onClick={() => onSelect(cert)}
          type="button"
        >
          View Certificate <span aria-hidden="true">↗</span>
        </button>
        {hasValidUrl && (
          <a
            className="text-link"
            href={cert.verificationUrl}
            rel="noreferrer"
            target="_blank"
          >
            Verify <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </article>
  )
}

export default function CertificatesPage() {
  const { certificates, profile } = usePortfolioData()
  const [activeFilter, setActiveFilter] = useState<CertificateFilter>('All')
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null)

  const sortedCertificates = useMemo(
    () =>
      [...certificates].sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder
        return b.issueDate.localeCompare(a.issueDate)
      }),
    [certificates],
  )

  const featuredCertificates = useMemo(
    () => sortedCertificates.filter((c) => c.isFeatured).slice(0, 4),
    [sortedCertificates],
  )

  const filteredCertificates = useMemo(
    () =>
      activeFilter === 'All'
        ? sortedCertificates
        : sortedCertificates.filter((c) => c.category === activeFilter),
    [activeFilter, sortedCertificates],
  )

  const verifiedCount = sortedCertificates.filter(
    (c) => getCredentialStatus(c) === 'Verified',
  ).length

  const categoryCount = new Set(sortedCertificates.map((c) => c.category)).size

  return (
    <main className="certificates-page">
      {/* 1. Page Hero */}
      <section aria-labelledby="certificates-heading" className="page-section">
        <div className="swiss-grid skills-hero-grid">
          <div className="skills-hero-copy">
            <p className="eyebrow">Credentials & Achievements</p>
            <h1 className="page-heading" id="certificates-heading">
              Learning, building, and growing.
            </h1>
            <p className="page-intro">
              A collection of certifications, training programs, courses, and
              technical achievements completed throughout my learning journey.
            </p>
          </div>

          <div className="cert-hero-summary">
            <div className="card cert-stat-box">
              <span className="mono-label">Published</span>
              <strong>{sortedCertificates.length}</strong>
            </div>
            <div className="card cert-stat-box">
              <span className="mono-label">Verified</span>
              <strong>{verifiedCount}</strong>
            </div>
            <div className="card cert-stat-box">
              <span className="mono-label">Categories</span>
              <strong>{categoryCount}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Credentials */}
      {featuredCertificates.length > 0 && (
        <section
          aria-labelledby="featured-certs-heading"
          className="page-section band"
        >
          <div className="swiss-grid">
            <RevealSection className="section-heading">
              <SectionHeading
                description="Most relevant technical credentials and verified coursework."
                eyebrow="Featured credentials"
                id="featured-certs-heading"
                title="Highlighted certifications."
              />
            </RevealSection>

            <StaggerGroup className="cert-featured-grid">
              {featuredCertificates.map((cert) => (
                <StaggerItem key={cert.id}>
                  <CertificateCard cert={cert} onSelect={setSelectedCert} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {/* 3. Category Filters + 4. Certificate Gallery */}
      <section
        aria-labelledby="gallery-certs-heading"
        className="page-section"
      >
        <div className="swiss-grid">
          <div className="project-section-heading">
            <SectionHeading
              description="Browse all published credentials by technical discipline. Click any certificate to inspect details or verify authenticity."
              eyebrow="Certificate gallery"
              id="gallery-certs-heading"
              title="All credentials."
            />
          </div>

          <div
            aria-label="Filter certificates by category"
            className="cert-filter-bar"
            role="group"
          >
            {FILTER_OPTIONS.map((option) => (
              <button
                aria-pressed={activeFilter === option}
                className={`filter-chip${activeFilter === option ? ' is-active' : ''}`}
                key={option}
                onClick={() => setActiveFilter(option)}
                type="button"
              >
                {option === 'All' ? 'All certificates' : option}
              </button>
            ))}
          </div>

          <div aria-live="polite" className="cert-gallery-wrap">
            {filteredCertificates.length > 0 ? (
              <div className="cert-gallery-grid">
                {filteredCertificates.map((cert) => (
                  <CertificateCard
                    cert={cert}
                    key={cert.id}
                    onSelect={setSelectedCert}
                  />
                ))}
              </div>
            ) : (
              <div className="card project-empty" role="status">
                <p>
                  No published certificates in <strong>{activeFilter}</strong> yet.
                </p>
                <button
                  className="button button--outline button--sm"
                  onClick={() => setActiveFilter('All')}
                  type="button"
                >
                  Show all certificates
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. Learning & Training */}
      <section aria-labelledby="training-heading" className="page-section band">
        <div className="swiss-grid">
          <RevealSection className="section-heading">
            <SectionHeading
              description="Courses, workshops, and technical seminars supporting my hands-on projects."
              eyebrow="Learning & training"
              id="training-heading"
              title="Courses & workshops."
            />
          </RevealSection>

          <StaggerGroup as="ul" className="skills-grid">
            {learningAndTraining.map((item) => (
              <StaggerItem as="li" className="card skill-card" key={item.title}>
                <span className="mono-label">
                  {item.index} · {item.type}
                </span>
                <h3>{item.title}</h3>
                <p className="cert-sub-meta">{item.provider}</p>
                <p>{item.detail}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 6. Achievements */}
      <section aria-labelledby="achievements-heading" className="page-section">
        <div className="swiss-grid">
          <RevealSection className="section-heading">
            <SectionHeading
              description="Academic milestones, project leadership, and practical recognitions."
              eyebrow="Achievements"
              id="achievements-heading"
              title="Milestones & recognitions."
            />
          </RevealSection>

          <StaggerGroup as="ol" className="experience-list">
            {academicAchievements.map((item) => (
              <StaggerItem as="li" className="card experience-item" key={item.title}>
                <div className="experience-header">
                  <span className="mono-label">{item.year}</span>
                  <span aria-hidden="true" className="experience-marker">
                    {item.index}
                  </span>
                </div>
                <h3>{item.title}</h3>
                <p className="cert-sub-meta">{item.organization}</p>
                <p>{item.detail}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 7. CTA */}
      <section aria-labelledby="cert-cta-heading" className="page-section band">
        <div className="swiss-grid projects-cta-grid">
          <div className="projects-cta-copy">
            <p className="eyebrow">Want to know more?</p>
            <h2 id="cert-cta-heading">
              Explore my projects and technical work to see how I apply what I’ve learned.
            </h2>
          </div>
          <div className="projects-cta-actions exp-cta-actions">
            <Link className="button" to="/projects">
              Explore Projects <span aria-hidden="true">→</span>
            </Link>
            {profile.resumeFileUrl ? (
              <a
                className="button button--outline"
                download={profile.resumeFileName || true}
                href={profile.resumeFileUrl}
              >
                Download Resume
              </a>
            ) : (
              <Link className="button button--outline" to="/contact">
                Contact Me <span aria-hidden="true">↗</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <CertificateDetailModal
        certificate={selectedCert}
        onClose={() => setSelectedCert(null)}
      />
    </main>
  )
}
