import { useState } from 'react'
import { Link } from 'react-router-dom'
import CertificateDetailModal from '@/components/certificates/certificate-detail-modal'
import HeroIntroduction from '@/components/home/hero-introduction'
import LandingSidebar from '@/components/home/landing-sidebar'
import TechLogoLoop from '@/components/home/tech-logo-loop'
import SocialLinks from '@/components/layout/social-links'
import {
  ParallaxLayer,
  RevealSection,
  StaggerGroup,
  StaggerItem,
} from '@/components/ui/motion-primitives'
import SectionHeading from '@/components/ui/section-heading'
import ProjectGallery from '@/components/work/project-gallery'
import { usePortfolioData } from '@/context/portfolio-data'
import {
  getCertificateYear,
  getCredentialStatus,
  type CertificateRecord,
} from '@/data/certificates'

const technicalInterests = [
  { label: '01', name: 'Backend' },
  { label: '02', name: 'IT Support' },
  { label: '03', name: 'Networking' },
  { label: '04', name: 'Systems' },
]

const workAreas = [
  {
    title: 'Software Development',
    detail: 'Building practical features, backend services, and useful tools.',
  },
  {
    title: 'IT Support',
    detail: 'Troubleshooting issues and explaining fixes in a clear, helpful way.',
  },
  {
    title: 'Infrastructure',
    detail: 'Exploring the systems, networks, and services behind technology.',
  },
]

export default function HomePage() {
  const { certificates, experiences, profile, settings } = usePortfolioData()
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null)
  const vis = settings.sectionVisibility
  const recentExperience = experiences.slice(0, 3)
  const featuredCertificates = [...certificates]
    .filter((c) => c.isPublished && c.isFeatured)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 4)

  return (
    <main className="home-page">
      <LandingSidebar />

      <HeroIntroduction />

      <TechLogoLoop />

      {vis.highlights && (
        <section
          aria-labelledby="highlights-heading"
          className="page-section band highlights-section"
          id="highlights"
        >
          <div className="swiss-grid highlights-grid">
            <ParallaxLayer className="highlights-header" offset={-14}>
              <RevealSection>
                <SectionHeading
                  description="Areas of interest and technical strengths."
                  eyebrow="Technical interests"
                  id="highlights-heading"
                  title="Quick highlights."
                />
              </RevealSection>
            </ParallaxLayer>
            <StaggerGroup as="ul" className="technical-interest-list">
              {technicalInterests.map((interest) => (
                <StaggerItem as="li" className="card interest-item" key={interest.name}>
                  <span aria-hidden="true" className="mono-label">{interest.label}</span>
                  <strong>{interest.name}</strong>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {vis.projects && (
        <section
          aria-labelledby="projects-heading"
          className="page-section projects-section"
          id="projects"
        >
          <div className="swiss-grid">
            <RevealSection className="project-section-heading">
              <SectionHeading
                description="Selected projects synced from the portfolio database."
                eyebrow="Selected work"
                id="projects-heading"
                title="Featured projects."
              />
              <Link className="text-link" to="/projects">
                View All <span aria-hidden="true">→</span>
              </Link>
            </RevealSection>
            <ParallaxLayer className="projects-content" offset={-14}>
              <RevealSection delay={0.08}>
                <ProjectGallery showFilters={false} />
              </RevealSection>
            </ParallaxLayer>
          </div>
        </section>
      )}

      {vis.skills && (
        <section
          aria-labelledby="skills-heading"
          className="page-section band skills-section"
          id="skills"
        >
          <div className="swiss-grid">
            <RevealSection className="section-heading">
              <SectionHeading
                description="A practical mix of software development, support, and infrastructure work."
                eyebrow="What I do"
                id="skills-heading"
                title="Useful work, thoughtfully done."
              />
            </RevealSection>
            <StaggerGroup className="skills-grid">
              {workAreas.map((area, index) => (
                <StaggerItem as="article" className="card skill-card" key={area.title}>
                  <span aria-hidden="true" className="skill-index">0{index + 1}</span>
                  <h3>{area.title}</h3>
                  <p>{area.detail}</p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {vis.experience && (
        <section
          aria-labelledby="experience-heading"
          className="page-section experience-section"
          id="experience"
        >
          <div className="swiss-grid">
            <RevealSection className="project-section-heading">
              <SectionHeading
                description="Professional internship, freelance work, and project leadership."
                eyebrow="Recent experience"
                id="experience-heading"
                title="The path so far."
              />
              <Link className="text-link" to="/experience">
                Full Experience <span aria-hidden="true">→</span>
              </Link>
            </RevealSection>
            <StaggerGroup as="ol" className="experience-list">
              {recentExperience.map((item, index) => (
                <StaggerItem as="li" className="card experience-item" key={item.id}>
                  <div className="experience-header">
                    <span className="mono-label">
                      {item.employmentType.toUpperCase()}
                    </span>
                    <span aria-hidden="true" className="experience-marker">
                      0{index + 1}
                    </span>
                  </div>
                  <h3>{item.position}</h3>
                  <p>
                    {item.organization}
                    {item.period ? ` · ${item.period}` : ''}
                  </p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {featuredCertificates.length > 0 && (
        <section
          aria-labelledby="certificates-home-heading"
          className="page-section band certificates-home-section"
          id="certificates"
        >
          <div className="swiss-grid">
            <RevealSection className="project-section-heading">
              <SectionHeading
                description="Credentials and training that reflect my commitment to learning and professional development."
                eyebrow="Continuous learning"
                id="certificates-home-heading"
                title="Certificates & Achievements."
              />
              <Link className="text-link" to="/certificates">
                View all certificates <span aria-hidden="true">→</span>
              </Link>
            </RevealSection>

            <StaggerGroup className="home-cert-grid">
              {featuredCertificates.map((cert) => {
                const status = getCredentialStatus(cert)
                return (
                  <StaggerItem as="article" className="card cert-card" key={cert.id}>
                    <button
                      aria-label={`Preview ${cert.title}`}
                      className="cert-card-thumb"
                      onClick={() => setSelectedCert(cert)}
                      type="button"
                    >
                      <img
                        alt={`${cert.title} preview`}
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
                      {cert.issuer} · {getCertificateYear(cert.issueDate)}
                    </p>
                    <div className="cert-card-actions">
                      <button
                        className="text-link cert-inline-btn"
                        onClick={() => setSelectedCert(cert)}
                        type="button"
                      >
                        View certificate <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                  </StaggerItem>
                )
              })}
            </StaggerGroup>
          </div>
        </section>
      )}

      {vis.contact && (
        <section
          aria-labelledby="contact-heading"
          className="page-section contact-section"
          id="contact"
        >
          <div className="swiss-grid">
            <RevealSection className="contact-copy">
              <span className="eyebrow">Let’s connect</span>
              <h2 id="contact-heading">
                Have a good opportunity in mind?
              </h2>
              <p>
                I’d be glad to hear about a role, a project, or a technical problem worth solving.
              </p>
              <SocialLinks className="contact-socials" />
            </RevealSection>
            <ParallaxLayer className="contact-actions" offset={14}>
              <RevealSection delay={0.08}>
                <Link className="button" to="/contact">
                  Email {profile.firstName} <span aria-hidden="true">↗</span>
                </Link>
                <div className="resume-note" id="resume">
                  <span className="mono-label">CV</span>
                  {profile.resumeFileUrl ? (
                    <p id="resume-note">
                      Resume ready:{' '}
                      <a
                        className="text-link"
                        download={profile.resumeFileName || true}
                        href={profile.resumeFileUrl}
                      >
                        {profile.resumeFileName || 'Download PDF'}
                      </a>
                    </p>
                  ) : (
                    <p id="resume-note">
                      Resume PDF not added yet. Upload one in Admin Profile or add{' '}
                      <code>public/resume.pdf</code> to enable the download button.
                    </p>
                  )}
                </div>
              </RevealSection>
            </ParallaxLayer>
          </div>
        </section>
      )}

      <CertificateDetailModal
        certificate={selectedCert}
        onClose={() => setSelectedCert(null)}
      />
    </main>
  )
}
