import { Link } from 'react-router-dom'
import FadeContent from '@/components/FadeContent'
import ScrollReveal from '@/components/ScrollReveal'
import { StaggerGroup, StaggerItem } from '@/components/ui/motion-primitives'
import SectionHeading from '@/components/ui/section-heading'
import { usePortfolioData } from '@/context/portfolio-data'

const aboutHighlights = [
  {
    label: 'My background and interests',
    detail:
      'I’m an IT student and developer focused on software development, IT support, and the systems behind everyday tools. [Add your degree, school, and graduation year.]',
  },
  {
    label: 'My journey into IT',
    detail:
      'I chose IT because I enjoy understanding how systems work under the hood and turning unclear technical problems into reliable, practical fixes.',
  },
  {
    label: 'What motivates me',
    detail:
      'Building skills through hands-on projects, collaborating with teams, and creating software or support workflows that make technical work clearer for others.',
  },
]

const journey = [
  {
    year: '2023',
    title: 'Started IT / Learned programming',
    detail:
      'Built foundations in programming, core IT concepts, and troubleshooting fundamentals through coursework and self-study.',
  },
  {
    year: '2024',
    title: 'Built projects / Freelance',
    detail:
      'Applied technical skills to real web and backend projects, learning how to scope requirements and deliver working solutions.',
  },
  {
    year: '2025',
    title: 'Internship / Technical experience',
    detail:
      'Collaborated with teammates in a real technical environment, supporting systems, debugging issues, and documenting fixes.',
  },
  {
    year: '2026',
    title: 'Capstone / Career preparation',
    detail:
      'Leading capstone engineering work while sharpening backend, infrastructure, and IT support readiness for full-time roles.',
  },
]

const principles = [
  {
    index: '01',
    title: 'Learning',
    detail: 'Stay curious, read the docs, and turn unfamiliar bugs into lasting technical understanding.',
  },
  {
    index: '02',
    title: 'Responsibility',
    detail: 'Take ownership of tasks, communicate blockers early, and follow through until issues are resolved.',
  },
  {
    index: '03',
    title: 'Consistency',
    detail: 'Show up with steady habits—clean code, clear notes, and reliable execution every day.',
  },
  {
    index: '04',
    title: 'Problem Solving',
    detail: 'Break complex issues down methodically, test assumptions, and prioritize practical solutions.',
  },
]

const careerDirections = [
  {
    index: '01',
    area: 'IT Support',
    detail: 'Diagnosing hardware, software, and user issues with clarity and patience.',
  },
  {
    index: '02',
    area: 'Systems',
    detail: 'Understanding operating systems, tooling, and how technical environments stay reliable.',
  },
  {
    index: '03',
    area: 'Backend',
    detail: 'Designing dependable APIs, data models, and services that power real applications.',
  },
  {
    index: '04',
    area: 'Infrastructure',
    detail: 'Working with networks, deployments, and foundational services at scale.',
  },
]

export default function AboutPage() {
  const { profile, settings } = usePortfolioData()
  const initials = profile.fullName.slice(0, 2).toUpperCase() || 'ED'
  const aboutContent = settings.aboutContent
  const activeHighlights =
    aboutContent.highlights.length > 0 ? aboutContent.highlights : aboutHighlights
  const activeJourney =
    aboutContent.journey.length > 0 ? aboutContent.journey : journey
  const activePrinciples =
    aboutContent.principles.length > 0 ? aboutContent.principles : principles
  const activeDirections =
    aboutContent.careerDirections.length > 0
      ? aboutContent.careerDirections
      : careerDirections
  const aboutPhoto =
    settings.aboutPhotoUrl || aboutContent.aboutPhotoUrl || profile.photoUrl
  const aboutLead = aboutContent.lead || profile.aboutMe

  return (
    <main className="about-page">
      <section aria-labelledby="about-heading" className="page-section about-hero">
        <div className="swiss-grid about-intro-grid">
          <FadeContent
            className="about-portrait"
            duration={0.55}
            effect="fade"
            once
            trigger="mount"
          >
            <div className="profile-image">
              <img
                alt={`Portrait of ${profile.fullName}`}
                decoding="async"
                fetchPriority="high"
                src={aboutPhoto}
              />
            </div>
            <div className="profile-caption">
              <div className="profile-caption-identity">
                <span aria-hidden="true" className="profile-initials">{initials}</span>
                <span>
                  <strong>{profile.fullName}</strong>
                  <small>{profile.professionalTitle}</small>
                </span>
              </div>
              <span aria-hidden="true" className="mono-label">ABOUT</span>
            </div>
          </FadeContent>

          <FadeContent
            className="about-intro-copy"
            delay={0.08}
            duration={0.55}
            effect="fade"
            once
            trigger="mount"
          >
            <p className="eyebrow">About me</p>
            <h1 className="page-heading" id="about-heading">
              A little about me.
            </h1>
            <div className="about-lead">
              <ScrollReveal
                baseOpacity={0.25}
                baseRotation={0}
                containerClassName="scroll-reveal-inline"
                duration={0.65}
                effect="rise"
                enableBlur={false}
                mode="enter"
                stagger={0.025}
                textClassName="scroll-reveal-text"
              >
                {aboutLead}
              </ScrollReveal>
            </div>
            <div className="about-highlights">
              {activeHighlights.map((item) => (
                <div className="card about-highlight-item" key={item.label}>
                  <h2>{item.label}</h2>
                  <p>{item.detail}</p>
                </div>
              ))}
            </div>
          </FadeContent>
        </div>
      </section>

      <section aria-labelledby="journey-heading" className="page-section band">
        <div className="swiss-grid">
          <SectionHeading
            description="Key milestones that shaped my technical skills, project experience, and teamwork."
            eyebrow="My journey"
            id="journey-heading"
            title="From fundamentals to real-world systems."
          />
          <StaggerGroup as="ol" className="journey-timeline">
            {activeJourney.map((step, index) => (
              <StaggerItem as="li" className="journey-step" key={`${step.year}-${index}`}>
                <div className="journey-year-col">
                  <span className="journey-year">{step.year}</span>
                  {index < activeJourney.length - 1 && (
                    <span aria-hidden="true" className="journey-connector">↓</span>
                  )}
                </div>
                <div className="card journey-content">
                  <h3>{step.title}</h3>
                  <p>{step.detail}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section aria-labelledby="principles-heading" className="page-section">
        <div className="swiss-grid">
          <SectionHeading
            description="The habits and standards I bring to every project, support ticket, and team."
            eyebrow="My working principles"
            id="principles-heading"
            title="How I approach the work."
          />
          <StaggerGroup className="principles-grid">
            {activePrinciples.map((principle) => (
              <StaggerItem as="article" className="card principle-card" key={principle.title}>
                <span aria-hidden="true" className="mono-label">{principle.index}</span>
                <h3>{principle.title}</h3>
                <p>{principle.detail}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section aria-labelledby="direction-heading" className="page-section band">
        <div className="swiss-grid">
          <div className="direction-header">
            <SectionHeading
              description="I’m aiming for early-career roles where I can contribute immediately, learn from experienced engineers, and grow across software and systems."
              eyebrow="Career direction"
              id="direction-heading"
              title="Where I’m headed next."
            />
            <div className="direction-actions">
              <Link className="button" to="/projects">
                View Projects <span aria-hidden="true">↗</span>
              </Link>
              <Link className="button button--outline" to="/contact">
                Let’s Connect
              </Link>
            </div>
          </div>
          <StaggerGroup as="ul" className="direction-grid">
            {activeDirections.map((item) => (
              <StaggerItem as="li" className="card direction-card" key={item.area}>
                <span aria-hidden="true" className="mono-label">{item.index}</span>
                <h3>{item.area}</h3>
                <p>{item.detail}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>
    </main>
  )
}
