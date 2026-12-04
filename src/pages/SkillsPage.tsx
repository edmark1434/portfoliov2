'use client'

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePortfolioData } from '@/context/portfolio-data'

type FilterCategory = 'All' | 'Development' | 'IT Support' | 'Networking' | 'Systems'

type RelatedLinkItem = {
  label: string
  to: string
}

type SkillItem = {
  name: string
  category: string
  icon?: string
  level: string
  usage: string
  related: string
  relatedTo?: string
  relatedLinks?: RelatedLinkItem[]
}

type SkillGroup = {
  id: string
  title: string
  filter: Exclude<FilterCategory, 'All'>
  summary: string
  subgroups?: {
    title: string
    skills: SkillItem[]
  }[]
  skills?: SkillItem[]
}

const filterOptions: FilterCategory[] = [
  'All',
  'Development',
  'IT Support',
  'Networking',
  'Systems',
]

const skillGroups: SkillGroup[] = [
  {
    id: 'software-development',
    title: 'Software Development',
    filter: 'Development',
    summary: 'Backend services, REST APIs, and responsive frontend interfaces.',
    subgroups: [
      {
        title: 'Backend',
        skills: [
          {
            name: 'Node.js',
            category: 'Backend',
            level: 'Project Experience',
            usage:
              'Used for backend APIs, application logic, integrations, and real-time functionality.',
            related: 'Backend project',
            relatedTo: '/projects/backend-api-services',
          },
          {
            name: 'Express',
            category: 'Backend',
            level: 'Project Experience',
            usage:
              'Structured REST endpoints, middleware, request validation, and authentication flows.',
            related: 'Backend project',
            relatedTo: '/projects/backend-api-services',
          },
          {
            name: 'Python / FastAPI',
            category: 'Backend',
            level: 'Practiced',
            usage:
              'Built lightweight API services, automation scripts, and data-processing utilities.',
            related: 'Coursework & scripting labs',
          },
        ],
      },
      {
        title: 'Frontend',
        skills: [
          {
            name: 'React',
            category: 'Frontend',
            level: 'Project Experience',
            usage:
              'Built component-based interfaces, client-side routing, and interactive dashboards.',
            related: 'Portfolio & web apps',
            relatedTo: '/work',
          },
          {
            name: 'Next.js',
            category: 'Frontend',
            level: 'Practiced',
            usage:
              'Developed full-stack web projects with structured routing and server-side rendering.',
            related: 'Capstone & freelance work',
          },
          {
            name: 'JavaScript / TS',
            category: 'Frontend',
            level: 'Project Experience',
            usage:
              'Used across frontend and backend codebases with typed interfaces and modular patterns.',
            related: 'Web & API projects',
          },
        ],
      },
    ],
  },
  {
    id: 'databases-tools',
    title: 'Databases & Tools',
    filter: 'Development',
    summary: 'Data persistence, caching, version control, and containerized workflows.',
    skills: [
      {
        name: 'PostgreSQL',
        category: 'Databases & Tools',
        level: 'Project Experience',
        usage: 'Designed relational schemas, migrations, and indexed queries for backend apps.',
        related: 'Backend project',
        relatedTo: '/projects/backend-api-services',
      },
      {
        name: 'MongoDB',
        category: 'Databases & Tools',
        level: 'Practiced',
        usage: 'Modeled document collections for flexible application prototypes and school projects.',
        related: 'Web development projects',
      },
      {
        name: 'Redis',
        category: 'Databases & Tools',
        level: 'Familiar',
        usage: 'Explored key-value caching and session storage patterns for faster API responses.',
        related: 'Backend lab experiments',
      },
      {
        name: 'Git',
        category: 'Databases & Tools',
        level: 'Project Experience',
        usage: 'Daily branching, pull requests, code reviews, and release history across team repos.',
        related: 'Team & capstone projects',
      },
      {
        name: 'Docker',
        category: 'Databases & Tools',
        level: 'Hands-on Practice',
        usage: 'Containerized local databases and services for reproducible development environments.',
        related: 'Infrastructure project',
        relatedTo: '/projects/it-support-systems',
      },
    ],
  },
  {
    id: 'it-support-systems',
    title: 'IT Support & Systems',
    filter: 'IT Support',
    summary: 'End-user troubleshooting, workstation administration, and hardware diagnostics.',
    skills: [
      {
        name: 'Windows',
        category: 'IT Support & Systems',
        level: 'Hands-on Practice',
        usage: 'Configured OS settings, updates, system utilities, and workstation troubleshooting.',
        related: 'IT support project',
        relatedTo: '/projects/it-support-systems',
      },
      {
        name: 'Troubleshooting',
        category: 'IT Support & Systems',
        level: 'Project Experience',
        usage: 'Diagnosed software, connectivity, and configuration issues with clear documentation.',
        related: 'Internship & support labs',
      },
      {
        name: 'User Management',
        category: 'IT Support & Systems',
        level: 'Practiced',
        usage: 'Handled account provisioning, permissions, password resets, and access hygiene.',
        related: 'IT support labs',
      },
      {
        name: 'Hardware',
        category: 'IT Support & Systems',
        level: 'Hands-on Practice',
        usage: 'Performed component diagnostics, peripheral setup, and workstation maintenance.',
        related: 'School & support experience',
      },
    ],
  },
  {
    id: 'networking',
    title: 'Networking',
    filter: 'Networking',
    summary: 'Practiced network configuration, subnetting, VLANs, routing, and troubleshooting.',
    skills: [
      {
        name: 'TCP/IP',
        category: 'Networking',
        level: 'Hands-on Practice',
        usage: 'Applied OSI/TCP-IP fundamentals to inspect packets and isolate connectivity issues.',
        related: 'Networking labs',
      },
      {
        name: 'Subnetting',
        category: 'Networking',
        level: 'Hands-on Practice',
        usage: 'Planned IPv4 address schemes and CIDR allocations for segmented lab topologies.',
        related: 'Cisco / school networking labs',
      },
      {
        name: 'VLAN',
        category: 'Networking',
        level: 'Hands-on Practice',
        usage: 'Configured switch VLANs and trunk links to separate traffic across departments.',
        related: 'Packet Tracer topologies',
      },
      {
        name: 'Routing',
        category: 'Networking',
        level: 'Hands-on Practice',
        usage: 'Set up static and dynamic routing tables and verified reachability across subnets.',
        related: 'Networking coursework',
      },
      {
        name: 'Packet Tracer',
        category: 'Networking',
        level: 'Hands-on Practice',
        usage: 'Simulated multi-router and multi-switch environments to test and debug configurations.',
        related: 'Network simulation labs',
      },
    ],
  },
  {
    id: 'infrastructure-cloud',
    title: 'Infrastructure & Cloud',
    filter: 'Systems',
    summary: 'Linux environments, virtual machines, cloud fundamentals, and service deployment.',
    skills: [
      {
        name: 'Linux',
        category: 'Infrastructure & Cloud',
        level: 'Hands-on Practice',
        usage: 'Managed files, permissions, systemd services, and shell workflows on Linux servers.',
        related: 'Infrastructure project',
        relatedTo: '/projects/it-support-systems',
      },
      {
        name: 'Virtualization',
        category: 'Infrastructure & Cloud',
        level: 'Practiced',
        usage: 'Built isolated VM labs for testing operating systems, networking, and server setups.',
        related: 'Home & school lab environments',
      },
      {
        name: 'Cloud Fundamentals',
        category: 'Infrastructure & Cloud',
        level: 'Familiar',
        usage: 'Learned core compute, storage, IAM, and networking concepts for hosted workloads.',
        related: 'Cloud coursework & labs',
      },
      {
        name: 'Deployment',
        category: 'Infrastructure & Cloud',
        level: 'Project Experience',
        usage: 'Configured environment variables, build pipelines, and reverse-proxied app hosting.',
        related: 'Web & backend deployments',
      },
    ],
  },
  {
    id: 'security-monitoring',
    title: 'Security & Monitoring',
    filter: 'Systems',
    summary: 'Foundational defensive practices, log inspection, and observability concepts.',
    skills: [
      {
        name: 'Security Labs',
        category: 'Security & Monitoring',
        level: 'Hands-on Practice',
        usage: 'Practiced basic hardening, access control checks, and common vulnerability awareness.',
        related: 'Cybersecurity coursework & labs',
      },
      {
        name: 'Log Analysis',
        category: 'Security & Monitoring',
        level: 'Practiced',
        usage: 'Reviewed application and system logs to trace errors, failed logins, and anomalies.',
        related: 'Troubleshooting & server labs',
      },
      {
        name: 'SIEM Fundamentals',
        category: 'Security & Monitoring',
        level: 'Familiar',
        usage: 'Explored alert triage concepts, event correlation, and centralized log collection.',
        related: 'Security monitoring study',
      },
    ],
  },
]

function SkillCard({ skill }: { skill: SkillItem }) {
  return (
    <article className="card skill-detail-card">
      <div className="skill-card-header">
        <div className="skill-card-title-row">
          {skill.icon && (
            <img
              alt={`${skill.name} icon`}
              className="skill-card-icon"
              decoding="async"
              loading="lazy"
              src={skill.icon}
            />
          )}
          <div>
            <span className="mono-label">{skill.category}</span>
            <h3 className="skill-card-name">{skill.name}</h3>
          </div>
        </div>
        <span className="skill-level-label">{skill.level}</span>
      </div>
      <p className="skill-card-usage">{skill.usage}</p>
      <div className="skill-card-footer">
        <span className="mono-label">Related</span>
        {skill.relatedLinks && skill.relatedLinks.length > 0 ? (
          <div className="skill-related-links">
            {skill.relatedLinks.map((item) => (
              <Link className="skill-related-link" key={item.to} to={item.to}>
                {item.label} <span aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        ) : skill.relatedTo ? (
          <Link className="skill-related-link" to={skill.relatedTo}>
            {skill.related} <span aria-hidden="true">↗</span>
          </Link>
        ) : (
          <span className="skill-related-text">{skill.related}</span>
        )}
      </div>
    </article>
  )
}

function mapCategoryToFilter(category: string): Exclude<FilterCategory, 'All'> {
  const normalized = category.toLowerCase()
  if (normalized.includes('network')) return 'Networking'
  if (normalized.includes('support')) return 'IT Support'
  if (
    normalized.includes('system') ||
    normalized.includes('cloud') ||
    normalized.includes('security') ||
    normalized.includes('infra')
  ) {
    return 'Systems'
  }
  return 'Development'
}

export default function SkillsPage() {
  const { skills: dbSkills, projects, labs } = usePortfolioData()
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('All')

  const activeGroups = useMemo<SkillGroup[]>(() => {
    if (dbSkills.length === 0) return skillGroups

    const byCategory = new Map<string, SkillItem[]>()
    for (const s of dbSkills) {
      const cat = s.category || 'Technical'
      const list = byCategory.get(cat) ?? []

      const projectLinks: RelatedLinkItem[] = (s.relatedProjectIds || [])
        .filter(Boolean)
        .map((ref) => {
          const match = projects.find((p) => p.id === ref)
          return {
            label: match?.title || ref,
            to: `/projects/${match?.id || ref}`,
          }
        })

      const labLinks: RelatedLinkItem[] = (s.relatedLabIds || [])
        .filter(Boolean)
        .map((ref) => {
          const match = labs.find((l) => l.id === ref)
          return {
            label: match?.title || ref,
            to: `/labs/${match?.id || ref}`,
          }
        })

      const relatedLinks = [...projectLinks, ...labLinks]

      list.push({
        name: s.name,
        category: cat,
        icon: s.icon || undefined,
        level: s.level,
        usage: s.description || 'Applied in hands-on projects and technical labs.',
        related: relatedLinks.length > 0 ? relatedLinks[0].label : 'Projects & labs',
        relatedTo: relatedLinks.length > 0 ? relatedLinks[0].to : undefined,
        relatedLinks,
      })
      byCategory.set(cat, list)
    }

    return Array.from(byCategory.entries()).map(([category, items]) => ({
      id: category.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: category,
      filter: mapCategoryToFilter(category),
      summary: `Hands-on experience and practical work in ${category.toLowerCase()}.`,
      skills: items,
    }))
  }, [dbSkills, labs, projects])

  const visibleGroups =
    activeFilter === 'All'
      ? activeGroups
      : activeGroups.filter((group) => group.filter === activeFilter)

  return (
    <main className="skills-page">
      <section aria-labelledby="skills-page-heading" className="page-section">
        <div className="swiss-grid skills-hero-grid">
          <div className="skills-hero-copy">
            <p className="eyebrow">Technical skills</p>
            <h1 className="page-heading" id="skills-page-heading">
              Technical skills.
            </h1>
            <p className="page-intro">
              Skills I have developed through projects, school, and labs—described by
              real hands-on context rather than arbitrary percentages.
            </p>
          </div>
          <div
            aria-label="Filter technical skills by category"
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

      <div aria-live="polite" className="skills-groups-wrap">
        {visibleGroups.map((group, index) => (
          <section
            aria-labelledby={`group-${group.id}`}
            className={`page-section${index % 2 === 0 ? ' band' : ''}`}
            id={group.id}
            key={group.id}
          >
            <div className="swiss-grid">
              <header className="section-heading">
                <p className="eyebrow">{group.filter}</p>
                <h2 id={`group-${group.id}`}>{group.title}</h2>
                <p className="section-description">{group.summary}</p>
              </header>

              {group.subgroups ? (
                <div className="skill-subgroups-grid">
                  {group.subgroups.map((subgroup) => (
                    <div className="skill-subgroup" key={subgroup.title}>
                      <h3 className="skill-subgroup-title">{subgroup.title}</h3>
                      <div className="skill-subgroup-list">
                        {subgroup.skills.map((skill) => (
                          <SkillCard key={skill.name} skill={skill} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="skills-cards-grid">
                  {group.skills?.map((skill) => (
                    <SkillCard key={skill.name} skill={skill} />
                  ))}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}
