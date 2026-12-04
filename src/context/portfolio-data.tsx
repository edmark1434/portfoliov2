'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import type {
  AdminArticle,
  AdminEducation,
  AdminExperience,
  AdminLab,
  AdminProfile,
  AdminProject,
  AdminSkill,
  SocialLinkEntry,
} from '@/context/admin-store'
import {
  ARTICLE_CATEGORIES,
  articles as fallbackArticles,
  type Article,
  type ArticleCategory,
} from '@/data/articles'
import {
  initialCertificates,
  type CertificateRecord,
} from '@/data/certificates'
import {
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_TECH_LOGOS,
  type AboutPageContent,
  type TechLogoEntry,
} from '@/data/site-content'
import { labs as fallbackLabs, type Lab, type LabFilter } from '@/data/labs'
import {
  projects as fallbackProjects,
  type Project,
  type ProjectFilter,
} from '@/data/projects'
import { apiRequest } from '@/lib/api'

export type PublicProfile = {
  fullName: string
  firstName: string
  professionalTitle: string
  headline: string
  shortIntroduction: string
  aboutMe: string
  email: string
  location: string
  availability: string
  photoUrl: string
  githubUrl: string
  linkedinUrl: string
  otherLinks: SocialLinkEntry[]
  resumeFileName: string
  resumeFileUrl: string
}

export type PublicExperience = {
  id: string
  period: string
  position: string
  organization: string
  employmentType: string
  location: string
  description: string
  responsibilities: string[]
  achievements: string[]
  technologies: string[]
}

export type PublicEducation = {
  id: string
  period: string
  institution: string
  degree: string
  location: string
  description: string
  achievements: string[]
}

export type PublicSkill = {
  id: string
  name: string
  category: string
  icon: string
  level: string
  description: string
  relatedProjectId: string
  relatedProjectIds: string[]
  relatedLabId: string
  relatedLabIds: string[]
}

export type PublicSettings = {
  websiteName: string
  siteTitle: string
  logoUrl: string
  faviconUrl: string
  lanyardPhotoUrl: string
  aboutPhotoUrl: string
  heroTitle: string
  heroDescription: string
  ctaText: string
  aboutContent: AboutPageContent
  techLogos: TechLogoEntry[]
  sectionVisibility: {
    highlights: boolean
    projects: boolean
    skills: boolean
    experience: boolean
    contact: boolean
    availabilityBadge: boolean
  }
}

type DbProjectRow = AdminProject & {
  galleryItems?: Array<{ url: string; caption: string; alt: string }>
}

type DbLabRow = AdminLab & {
  evidenceItems?: Array<{ url: string; caption: string; alt: string }>
}

type PortfolioApiPayload = {
  projects?: DbProjectRow[]
  experiences?: AdminExperience[]
  education?: AdminEducation[]
  skills?: AdminSkill[]
  labs?: DbLabRow[]
  articles?: AdminArticle[]
  certificates?: CertificateRecord[]
  profile?: AdminProfile | null
  settingsMap?: Record<string, unknown>
}

export type PortfolioDataContextValue = {
  projects: Project[]
  experiences: PublicExperience[]
  education: PublicEducation[]
  skills: PublicSkill[]
  labs: Lab[]
  articles: Article[]
  certificates: CertificateRecord[]
  profile: PublicProfile
  settings: PublicSettings
  synced: boolean
  getProjectBySlug: (slug: string | undefined) => Project | undefined
  getLabBySlug: (slug: string | undefined) => Lab | undefined
  getArticleBySlug: (slug: string | undefined) => Article | undefined
}

const DEFAULT_PROFILE: PublicProfile = {
  fullName: 'Edmark',
  firstName: 'Edmark',
  professionalTitle: 'Software · IT Support · Systems',
  headline:
    'I build software, troubleshoot systems, and turn technical problems into solutions.',
  shortIntroduction:
    'I’m interested in software development, IT support, and the systems that help people get things done.',
  aboutMe:
    'I’m Edmark—an aspiring software developer and IT generalist who enjoys building practical tools, troubleshooting systems, and working with teams to solve real technical problems.',
  email: 'your.email@example.com',
  location: 'Cebu, Philippines',
  availability: 'Available for opportunities',
  photoUrl: '/art/portrait-placeholder.svg',
  githubUrl: 'https://github.com/your-username',
  linkedinUrl: 'https://www.linkedin.com/in/your-profile/',
  otherLinks: [],
  resumeFileName: '',
  resumeFileUrl: '',
}

const DEFAULT_SETTINGS: PublicSettings = {
  websiteName: 'Edmark',
  siteTitle: 'Edmark — Software, IT Support & Systems',
  logoUrl: '/icon.svg',
  faviconUrl: '/icon.svg',
  lanyardPhotoUrl: '/art/portrait-placeholder.svg',
  aboutPhotoUrl: '/art/portrait-placeholder.svg',
  heroTitle:
    'I build software, troubleshoot systems, and turn technical problems into solutions.',
  heroDescription:
    'I’m interested in software development, IT support, and the systems that help people get things done.',
  ctaText: 'View My Projects',
  aboutContent: DEFAULT_ABOUT_CONTENT,
  techLogos: DEFAULT_TECH_LOGOS,
  sectionVisibility: {
    highlights: true,
    projects: true,
    skills: true,
    experience: true,
    contact: true,
    availabilityBadge: true,
  },
}

const DEFAULT_EXPERIENCES: PublicExperience[] = [
  {
    id: 'msy-internship',
    period: '2023',
    position: 'IT Support Intern',
    organization: 'MSY Corporation',
    employmentType: 'Internship',
    location: 'Cebu, Philippines',
    description:
      'Assisted employees with day-to-day workstation, software, and connectivity issues while supporting hardware maintenance and cloud migration tasks.',
    responsibilities: [
      'Troubleshooting employee computers',
      'Windows and software support',
      'Network connectivity',
      'Printer, CCTV, and hardware support',
      'Office 365 support',
      'Cloud migration assistance',
    ],
    achievements: [
      'Documented recurring workstation and printer troubleshooting steps for faster resolution.',
    ],
    technologies: ['Windows', 'Office 365', 'Networking', 'Hardware', 'CCTV'],
  },
  {
    id: 'freelance-mc',
    period: '2024–2025',
    position: 'Freelance Minecraft Configurator',
    organization: 'Independent Client Work',
    employmentType: 'Freelance',
    location: 'Remote',
    description:
      'Translated client feature requests into stable, customized server setups and resolved plugin conflicts and configuration errors.',
    responsibilities: [
      'Server configuration',
      'Client requirements',
      'Technical problem solving',
    ],
    achievements: [],
    technologies: ['YAML', 'JSON', 'Linux', 'Server Administration'],
  },
  {
    id: 'ensemble-pm',
    period: '2025–2026',
    position: 'Ensemble Capstone — Project Manager',
    organization: 'Ensemble',
    employmentType: 'Project',
    location: 'Cebu Technological University',
    description:
      'Led project planning and team coordination while contributing directly as a backend developer across authentication, real-time chat, RAG chatbot, KYC, payments, and admin workflows.',
    responsibilities: [
      'Coordinating project development and teamwork',
      'Backend API architecture and database modeling',
      'Milestone tracking and sprint reviews',
    ],
    achievements: [
      'Delivered full-stack capstone platform integrating real-time chat, KYC, and payment webhooks.',
    ],
    technologies: ['Node.js', 'Express', 'PostgreSQL', 'React', 'WebSockets'],
  },
]

const DEFAULT_EDUCATION: PublicEducation[] = [
  {
    id: 'ctu-bsit',
    period: '2023–2027',
    institution: 'Cebu Technological University',
    degree: 'Bachelor of Science in Information Technology',
    location: 'Cebu, Philippines',
    description:
      'Coursework and hands-on labs in software development, database systems, networking, systems administration, and IT support.',
    achievements: ['Capstone Project Manager — Ensemble Platform'],
  },
]

const DEFAULT_SKILLS: PublicSkill[] = []

function formatPeriod(
  startDate: string,
  endDate: string,
  isCurrent: boolean,
): string {
  if (isCurrent && !endDate) {
    return `${startDate || 'Start'}–Present`
  }
  if (!endDate || startDate === endDate) {
    return startDate || '—'
  }
  return `${startDate}–${endDate}`
}

function estimateReadingTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length
  const mins = Math.max(1, Math.ceil(words / 200))
  return `${mins} min read`
}

function mapDbProject(row: DbProjectRow, index: number): Project {
  const slug = row.slug || row.id
  const fallback = fallbackProjects.find(
    (p) => p.id === slug || p.id === row.id,
  )
  const filter: Exclude<ProjectFilter, 'All'> =
    (['Web', 'Backend', 'Systems', 'Networking', 'Security'].includes(
      row.category,
    )
      ? row.category
      : fallback?.filter || 'Web') as Exclude<ProjectFilter, 'All'>

  const descriptionParts = (row.fullDescription || '')
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean)

  const lessonsFromDb = (row.challengesAndLessons || '')
    .split(/\r?\n/)
    .map((line) => line.replace(/^Lesson:\s*/i, '').trim())
    .filter((line) => line && !/^Challenge:|^Solution:/i.test(line))

  const architectureLayers = (row.architectureNotes || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, rest] = line.split(':')
      if (rest) {
        return {
          label: label.trim(),
          nodes: rest
            .split(',')
            .map((n) => n.trim())
            .filter(Boolean),
        }
      }
      return { label: 'Architecture', nodes: [line] }
    })

  return {
    ...(fallback ?? {
      id: slug,
      number: String(index + 1).padStart(2, '0'),
      title: row.title,
      subtitle: row.shortDescription,
      filter,
      category: `${filter} Project`,
      summary: row.shortDescription,
      techStack: row.technologies.length > 0 ? row.technologies : [filter],
      image: row.coverImage || '/art/project-one.svg',
      imageAlt: `${row.title} preview`,
      overview: {
        what: descriptionParts[0] || row.shortDescription,
        why: descriptionParts[1] || row.problem || row.shortDescription,
        who: 'End users, teams, and technical reviewers.',
      },
      problem: row.problem || row.shortDescription,
      solution: row.solution || row.fullDescription || row.shortDescription,
      role: {
        title: row.role || 'Developer',
        contributions:
          row.responsibilities.length > 0
            ? row.responsibilities
            : ['Design, implementation, and verification'],
      },
      stackGroups: [
        {
          group: filter,
          items: row.technologies.length > 0 ? row.technologies : [filter],
        },
      ],
      lessons:
        lessonsFromDb.length > 0
          ? lessonsFromDb
          : ['Iterative testing and clear documentation improve maintainability.'],
    }),
    id: slug,
    number: String(index + 1).padStart(2, '0'),
    title: row.title || fallback?.title || 'Untitled Project',
    subtitle: row.shortDescription || fallback?.subtitle || '',
    filter,
    category: fallback?.category || `${filter} Project`,
    summary: row.shortDescription || fallback?.summary || '',
    techStack:
      row.technologies.length > 0
        ? row.technologies
        : fallback?.techStack || [filter],
    image: row.coverImage || fallback?.image || '/art/project-one.svg',
    imageAlt: fallback?.imageAlt || `${row.title} cover graphic`,
    featured: row.featured,
    githubUrl: row.repoUrl || fallback?.githubUrl,
    demoUrl: row.demoUrl || fallback?.demoUrl,
    overview: {
      what: descriptionParts[0] || fallback?.overview.what || row.shortDescription,
      why: descriptionParts[1] || fallback?.overview.why || row.problem || '',
      who: fallback?.overview.who || 'Users and stakeholders.',
    },
    problem: row.problem || fallback?.problem || row.shortDescription,
    solution: row.solution || fallback?.solution || row.fullDescription || '',
    role: {
      title: row.role || fallback?.role.title || 'Developer',
      contributions:
        row.responsibilities.length > 0
          ? row.responsibilities
          : fallback?.role.contributions || [],
    },
    architecture:
      architectureLayers.length > 0
        ? {
            summary:
              fallback?.architecture?.summary ||
              'High-level system architecture and component layout.',
            layers: architectureLayers,
          }
        : fallback?.architecture,
    features:
      row.galleryItems && row.galleryItems.length > 0
        ? row.galleryItems.map((item, idx) => ({
            title: item.caption || `Screenshot ${idx + 1}`,
            description: item.alt || item.caption || row.shortDescription,
            image: item.url,
            imageAlt: item.alt || `${row.title} screenshot ${idx + 1}`,
          }))
        : fallback?.features,
    lessons:
      lessonsFromDb.length > 0 ? lessonsFromDb : fallback?.lessons || [],
  }
}

function mapDbLab(row: DbLabRow, index: number): Lab {
  const slug = row.slug || row.id
  const fallback = fallbackLabs.find((l) => l.id === slug || l.id === row.id)

  const filterTag: Exclude<LabFilter, 'All Labs'> =
    row.category === 'Networking'
      ? 'Networking'
      : row.category === 'Linux'
        ? 'Linux'
        : row.category === 'Security'
          ? 'Security'
          : 'Systems'

  const diagramLayers = (row.diagramNotes || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, rest] = line.split(':')
      if (rest) {
        return {
          label: label.trim(),
          nodes: rest
            .split(',')
            .map((n) => n.trim())
            .filter(Boolean),
        }
      }
      return { label: 'Topology', nodes: [line] }
    })

  const testingLines = (row.testingAndResults || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)

  return {
    ...(fallback ?? {
      id: slug,
      number: String(index + 1).padStart(2, '0'),
      groupLabel: row.category,
      title: row.title,
      filters: [filterTag],
      highlights: row.tools.length > 0 ? row.tools.slice(0, 4) : [row.category],
      summary: row.objective,
      status: row.difficulty ? `${row.difficulty} · Completed` : 'Completed',
      objective: row.objective,
      environment: {
        operatingSystems:
          row.operatingSystems.length > 0 ? row.operatingSystems : ['Linux'],
        virtualMachines: row.environment ? [row.environment] : ['Local VM Lab'],
        tools: row.tools.length > 0 ? row.tools : [row.category],
      },
      diagram: {
        summary: row.diagramNotes || 'Lab topology and component layout.',
        layers:
          diagramLayers.length > 0
            ? diagramLayers
            : [{ label: 'Environment', nodes: [row.environment || row.category] }],
      },
      procedure:
        row.procedure.length > 0 ? row.procedure : [row.objective],
      configuration: {
        label: 'Configuration & Commands',
        snippet: row.configSnippet || '# Configuration recorded in lab notes',
      },
      testing: testingLines.length > 0 ? testingLines : ['Verified end-to-end lab behavior.'],
      results: testingLines.length > 0 ? testingLines : ['All lab objectives verified.'],
      troubleshooting: row.troubleshootingNotes
        ? [{ issue: 'Lab troubleshooting note', resolution: row.troubleshootingNotes }]
        : [],
      evidence: row.diagramImage
        ? [{ caption: `${row.title} diagram`, image: row.diagramImage, imageAlt: row.title }]
        : [],
      lessonsLearned:
        row.lessonsLearned.length > 0
          ? row.lessonsLearned
          : ['Hands-on verification deepens understanding of system behavior.'],
    }),
    id: slug,
    number: String(index + 1).padStart(2, '0'),
    groupLabel: row.category || fallback?.groupLabel || 'Systems',
    title: row.title || fallback?.title || 'Technical Lab',
    filters: fallback?.filters || [filterTag],
    highlights:
      row.tools.length > 0
        ? row.tools.slice(0, 4)
        : fallback?.highlights || [row.category],
    summary: row.objective || fallback?.summary || '',
    objective: row.objective || fallback?.objective || '',
    procedure:
      row.procedure.length > 0 ? row.procedure : fallback?.procedure || [],
    configuration: {
      label: fallback?.configuration.label || 'Configuration & Commands',
      snippet: row.configSnippet || fallback?.configuration.snippet || '',
    },
    evidence:
      row.evidenceItems && row.evidenceItems.length > 0
        ? row.evidenceItems.map((item, idx) => ({
            caption: item.caption || `Lab evidence ${idx + 1}`,
            image: item.url,
            imageAlt: item.alt || `${row.title} evidence ${idx + 1}`,
          }))
        : fallback?.evidence || [],
    lessonsLearned:
      row.lessonsLearned.length > 0
        ? row.lessonsLearned
        : fallback?.lessonsLearned || [],
  }
}

function mapDbArticle(row: AdminArticle): Article {
  const fallback = fallbackArticles.find(
    (a) => a.slug === row.slug || a.id === row.id,
  )
  const category: ArticleCategory = (ARTICLE_CATEGORIES as readonly string[]).includes(
    row.category,
  )
    ? (row.category as ArticleCategory)
    : 'Development'

  return {
    id: row.id,
    slug: row.slug || row.id,
    title: row.title,
    category,
    excerpt: row.excerpt || fallback?.excerpt || '',
    coverImage: row.coverImage || fallback?.coverImage || '/art/project-one.svg',
    coverAlt: fallback?.coverAlt || `${row.title} cover image`,
    publishedAt: row.publishDate || fallback?.publishedAt || '',
    readingTime: estimateReadingTime(row.content || ''),
    tags: row.tags.length > 0 ? row.tags : fallback?.tags || [category],
    seoTitle: row.seoTitle || `${row.title} — Edmark`,
    seoDescription: row.seoDescription || row.excerpt || '',
    content: row.content || fallback?.content || '',
  }
}

function parseBool(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value
  if (value === undefined || value === null) return fallback
  return String(value) === 'true' || String(value) === '1'
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value : fallback
}

const PortfolioDataContext = createContext<PortfolioDataContextValue | null>(
  null,
)

export function PortfolioDataProvider({ children }: PropsWithChildren) {
  const [projects, setProjects] = useState<Project[]>(fallbackProjects)
  const [experiences, setExperiences] =
    useState<PublicExperience[]>(DEFAULT_EXPERIENCES)
  const [education, setEducation] =
    useState<PublicEducation[]>(DEFAULT_EDUCATION)
  const [skills, setSkills] = useState<PublicSkill[]>(DEFAULT_SKILLS)
  const [labs, setLabs] = useState<Lab[]>(fallbackLabs)
  const [articles, setArticles] = useState<Article[]>(fallbackArticles)
  const [certificates, setCertificates] = useState<CertificateRecord[]>(() =>
    initialCertificates.filter((c) => c.isPublished),
  )
  const [profile, setProfile] = useState<PublicProfile>(DEFAULT_PROFILE)
  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_SETTINGS)
  const [synced, setSynced] = useState(false)

  useEffect(() => {
    let active = true

    async function loadPublicPortfolio() {
      const res = await apiRequest<PortfolioApiPayload>('/api/portfolio', {
        cache: 'no-store',
      })
      if (!active || !res.ok || !res.data) return

      const data = res.data

      if (Array.isArray(data.projects) && data.projects.length > 0) {
        setProjects(data.projects.map(mapDbProject))
      }

      if (Array.isArray(data.experiences) && data.experiences.length > 0) {
        setExperiences(
          data.experiences.map((exp) => ({
            id: exp.id,
            period: formatPeriod(
              exp.startDate,
              exp.endDate,
              exp.currentlyWorking,
            ),
            position: exp.position,
            organization: exp.organization,
            employmentType: exp.employmentType,
            location: exp.location,
            description: exp.description,
            responsibilities: exp.responsibilities,
            achievements: exp.achievements,
            technologies: exp.technologies,
          })),
        )
      }

      if (Array.isArray(data.education) && data.education.length > 0) {
        setEducation(
          data.education.map((edu) => ({
            id: edu.id,
            period: formatPeriod(
              edu.startDate,
              edu.endDate,
              edu.currentlyEnrolled,
            ),
            institution: edu.institution,
            degree: edu.degree,
            location: edu.location,
            description: edu.description,
            achievements: edu.achievements,
          })),
        )
      }

      if (Array.isArray(data.skills) && data.skills.length > 0) {
        setSkills(
          data.skills.map((skill) => {
            const relatedProjectIds =
              Array.isArray(skill.relatedProjectIds) &&
              skill.relatedProjectIds.length > 0
                ? skill.relatedProjectIds
                : skill.relatedProjectId
                  ? [skill.relatedProjectId]
                  : []
            const relatedLabIds =
              Array.isArray(skill.relatedLabIds) &&
              skill.relatedLabIds.length > 0
                ? skill.relatedLabIds
                : skill.relatedLabId
                  ? [skill.relatedLabId]
                  : []
            return {
              id: skill.id,
              name: skill.name,
              category: skill.category,
              icon: skill.icon || '',
              level: skill.level,
              description: skill.description,
              relatedProjectId: relatedProjectIds[0] || '',
              relatedProjectIds,
              relatedLabId: relatedLabIds[0] || '',
              relatedLabIds,
            }
          }),
        )
      }

      if (Array.isArray(data.labs) && data.labs.length > 0) {
        setLabs(data.labs.map(mapDbLab))
      }

      if (Array.isArray(data.articles) && data.articles.length > 0) {
        setArticles(data.articles.map(mapDbArticle))
      }

      if (Array.isArray(data.certificates) && data.certificates.length > 0) {
        setCertificates(data.certificates.filter((c) => c.isPublished))
      }

      if (data.profile) {
        const dbProfile = data.profile
        const fullName = dbProfile.fullName?.trim() || DEFAULT_PROFILE.fullName
        const firstName = fullName.split(/\s+/)[0] || fullName
        setProfile({
          fullName,
          firstName,
          professionalTitle:
            dbProfile.professionalTitle || DEFAULT_PROFILE.professionalTitle,
          headline: dbProfile.headline || DEFAULT_PROFILE.headline,
          shortIntroduction:
            dbProfile.shortIntroduction || DEFAULT_PROFILE.shortIntroduction,
          aboutMe: dbProfile.aboutMe || DEFAULT_PROFILE.aboutMe,
          email: dbProfile.email || DEFAULT_PROFILE.email,
          location: dbProfile.location || DEFAULT_PROFILE.location,
          availability:
            dbProfile.availability || DEFAULT_PROFILE.availability,
          photoUrl: dbProfile.photoUrl || DEFAULT_PROFILE.photoUrl,
          githubUrl: dbProfile.githubUrl || DEFAULT_PROFILE.githubUrl,
          linkedinUrl: dbProfile.linkedinUrl || DEFAULT_PROFILE.linkedinUrl,
          otherLinks: dbProfile.otherLinks || [],
          resumeFileName: dbProfile.resumeFileName || '',
          resumeFileUrl: dbProfile.resumeFileUrl || '',
        })
      }

      if (data.settingsMap && Object.keys(data.settingsMap).length > 0) {
        const map = data.settingsMap
        const visObj =
          map.sectionVisibility && typeof map.sectionVisibility === 'object'
            ? (map.sectionVisibility as Record<string, unknown>)
            : null
        const rawAbout =
          map.aboutContent && typeof map.aboutContent === 'object'
            ? (map.aboutContent as Partial<AboutPageContent>)
            : null
        const rawLogos = Array.isArray(map.techLogos)
          ? (map.techLogos as TechLogoEntry[])
          : null

        setSettings({
          websiteName: asString(
            map.websiteName ?? map.website_name,
            DEFAULT_SETTINGS.websiteName,
          ),
          siteTitle: asString(
            map.siteTitle ?? map.site_title,
            DEFAULT_SETTINGS.siteTitle,
          ),
          logoUrl: asString(map.logoUrl ?? map.logo_url, DEFAULT_SETTINGS.logoUrl),
          faviconUrl: asString(
            map.faviconUrl ?? map.favicon_url,
            DEFAULT_SETTINGS.faviconUrl,
          ),
          lanyardPhotoUrl: asString(
            map.lanyardPhotoUrl ?? map.lanyard_photo_url,
            DEFAULT_SETTINGS.lanyardPhotoUrl,
          ),
          aboutPhotoUrl: asString(
            map.aboutPhotoUrl ?? map.about_photo_url,
            DEFAULT_SETTINGS.aboutPhotoUrl,
          ),
          heroTitle: asString(
            map.heroTitle ?? map.hero_title,
            DEFAULT_SETTINGS.heroTitle,
          ),
          heroDescription: asString(
            map.heroDescription ?? map.hero_description,
            DEFAULT_SETTINGS.heroDescription,
          ),
          ctaText: asString(map.ctaText ?? map.cta_text, DEFAULT_SETTINGS.ctaText),
          aboutContent: rawAbout
            ? {
                ...DEFAULT_ABOUT_CONTENT,
                ...rawAbout,
                highlights: Array.isArray(rawAbout.highlights)
                  ? rawAbout.highlights
                  : DEFAULT_ABOUT_CONTENT.highlights,
                journey: Array.isArray(rawAbout.journey)
                  ? rawAbout.journey
                  : DEFAULT_ABOUT_CONTENT.journey,
                principles: Array.isArray(rawAbout.principles)
                  ? rawAbout.principles
                  : DEFAULT_ABOUT_CONTENT.principles,
                careerDirections: Array.isArray(rawAbout.careerDirections)
                  ? rawAbout.careerDirections
                  : DEFAULT_ABOUT_CONTENT.careerDirections,
              }
            : DEFAULT_ABOUT_CONTENT,
          techLogos:
            rawLogos && rawLogos.length > 0 ? rawLogos : DEFAULT_TECH_LOGOS,
          sectionVisibility: {
            highlights: parseBool(
              visObj?.highlights ?? map.show_highlights,
              true,
            ),
            projects: parseBool(visObj?.projects ?? map.show_projects, true),
            skills: parseBool(visObj?.skills ?? map.show_skills, true),
            experience: parseBool(
              visObj?.experience ?? map.show_experience,
              true,
            ),
            contact: parseBool(visObj?.contact ?? map.show_contact, true),
            availabilityBadge: parseBool(
              visObj?.availabilityBadge ?? map.show_availability_badge,
              true,
            ),
          },
        })
      }

      setSynced(true)
    }

    loadPublicPortfolio()

    return () => {
      active = false
    }
  }, [])

  const value = useMemo<PortfolioDataContextValue>(
    () => ({
      projects,
      experiences,
      education,
      skills,
      labs,
      articles,
      certificates,
      profile,
      settings,
      synced,
      getProjectBySlug: (slug) =>
        slug
          ? projects.find((item) => item.id === slug)
          : undefined,
      getLabBySlug: (slug) =>
        slug ? labs.find((item) => item.id === slug) : undefined,
      getArticleBySlug: (slug) =>
        slug
          ? articles.find((item) => item.slug === slug || item.id === slug)
          : undefined,
    }),
    [projects, experiences, education, skills, labs, articles, certificates, profile, settings, synced],
  )

  return (
    <PortfolioDataContext.Provider value={value}>
      {children}
    </PortfolioDataContext.Provider>
  )
}

export function usePortfolioData(): PortfolioDataContextValue {
  const ctx = useContext(PortfolioDataContext)
  if (!ctx) {
    throw new Error('usePortfolioData must be used inside PortfolioDataProvider')
  }
  return ctx
}
