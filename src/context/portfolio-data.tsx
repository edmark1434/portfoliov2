'use client'

import {
  createContext,
  useCallback,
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
import type { CertificateRecord } from '@/data/certificates'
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

export type PortfolioLoadStatus = 'loading' | 'ready' | 'error'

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
  status: PortfolioLoadStatus
  isLoading: boolean
  error: string | null
  retry: () => void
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
  const dc = row.detailContent || {}
  const hasDc = Object.keys(dc).length > 0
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

  const lessonsFromDb = Array.isArray(dc.lessons)
    ? dc.lessons.map((line) => String(line || '').trim()).filter(Boolean)
    : (row.challengesAndLessons || '')
        .split(/\r?\n/)
        .map((line) => line.replace(/^Lesson:\s*/i, '').trim())
        .filter((line) => line && !/^Challenge:|^Solution:/i.test(line))

  const parsedArchitectureLayers = (row.architectureNotes || '')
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

  const architectureLayers = Array.isArray(dc.architectureLayers)
    ? dc.architectureLayers
        .map((layer) => ({
          label: String(layer?.label || '').trim(),
          nodes: Array.isArray(layer?.nodes)
            ? layer.nodes.map((n) => String(n || '').trim()).filter(Boolean)
            : [],
        }))
        .filter((layer) => layer.label || layer.nodes.length > 0)
    : parsedArchitectureLayers.length > 0
      ? parsedArchitectureLayers
      : !hasDc
        ? fallback?.architecture?.layers || []
        : []

  const architectureImage = row.architectureImage || ''
  const architectureSummary =
    dc.architectureSummary !== undefined
      ? dc.architectureSummary
      : !hasDc
        ? fallback?.architecture?.summary ||
          'High-level system architecture and component layout.'
        : ''

  const architecture =
    architectureLayers.length > 0 ||
    architectureImage ||
    architectureSummary.trim()
      ? {
          summary:
            architectureSummary ||
            'High-level system architecture and component layout.',
          layers: architectureLayers,
          ...(architectureImage ? { image: architectureImage } : {}),
        }
      : undefined

  const techStack =
    Array.isArray(dc.technologies) && dc.technologies.length > 0
      ? dc.technologies
      : row.technologies.length > 0
        ? row.technologies
        : !hasDc && fallback?.techStack
          ? fallback.techStack
          : [filter]

  const stackGroups = Array.isArray(dc.stackGroups)
    ? dc.stackGroups
        .map((g) => ({
          group: String(g?.group || '').trim(),
          items: Array.isArray(g?.items)
            ? g.items.map((item) => String(item || '').trim()).filter(Boolean)
            : [],
        }))
        .filter((g) => g.group || g.items.length > 0)
    : !hasDc && fallback?.stackGroups
      ? fallback.stackGroups
      : techStack.length > 0
        ? [{ group: filter, items: techStack }]
        : []

  const features = Array.isArray(dc.features)
    ? dc.features
        .map((item, idx) => ({
          title: String(item?.title || '').trim() || `Feature ${idx + 1}`,
          description: String(item?.description || '').trim(),
          image: String(item?.image || '').trim(),
          imageAlt:
            String(item?.imageAlt || '').trim() ||
            `${row.title || fallback?.title || 'Project'} feature ${idx + 1}`,
        }))
        .filter((item) => item.title || item.description || item.image)
    : row.galleryItems && row.galleryItems.length > 0
      ? row.galleryItems.map((item, idx) => ({
          title: item.caption || `Screenshot ${idx + 1}`,
          description: item.alt || item.caption || row.shortDescription,
          image: item.url,
          imageAlt: item.alt || `${row.title} screenshot ${idx + 1}`,
        }))
      : !hasDc
        ? fallback?.features
        : undefined

  const challenges = Array.isArray(dc.challenges)
    ? dc.challenges
        .map((item) => ({
          challenge: String(item?.challenge || '').trim(),
          solution: String(item?.solution || '').trim(),
        }))
        .filter((item) => item.challenge || item.solution)
    : !hasDc
      ? fallback?.challenges
      : undefined

  const overviewWhat =
    dc.overviewWhat !== undefined
      ? dc.overviewWhat
      : descriptionParts[0] ||
        (!hasDc ? fallback?.overview.what || row.shortDescription : row.shortDescription)
  const overviewWhy =
    dc.overviewWhy !== undefined
      ? dc.overviewWhy
      : descriptionParts[1] ||
        (!hasDc ? fallback?.overview.why || row.problem || '' : row.problem || '')
  const overviewWho =
    dc.overviewWho !== undefined
      ? dc.overviewWho
      : !hasDc
        ? fallback?.overview.who || 'Users and stakeholders.'
        : ''

  return {
    ...(fallback ?? {
      id: slug,
      number: String(index + 1).padStart(2, '0'),
      title: row.title,
      subtitle: row.shortDescription,
      filter,
      category: `${filter} Project`,
      summary: row.shortDescription,
      techStack,
      image: row.coverImage || '/art/project-one.svg',
      imageAlt: `${row.title} preview`,
      overview: {
        what: overviewWhat,
        why: overviewWhy,
        who: overviewWho,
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
      stackGroups,
      lessons: lessonsFromDb,
    }),
    id: slug,
    number: String(index + 1).padStart(2, '0'),
    title: row.title || fallback?.title || 'Untitled Project',
    subtitle: row.shortDescription || fallback?.subtitle || '',
    filter,
    category:
      dc.categoryLabel !== undefined
        ? dc.categoryLabel || `${filter} Project`
        : fallback?.category || `${filter} Project`,
    summary: row.shortDescription || fallback?.summary || '',
    techStack,
    image: row.coverImage || fallback?.image || '/art/project-one.svg',
    imageAlt: fallback?.imageAlt || `${row.title} cover graphic`,
    featured: row.featured,
    githubUrl: hasDc ? row.repoUrl || undefined : row.repoUrl || fallback?.githubUrl,
    demoUrl: hasDc ? row.demoUrl || undefined : row.demoUrl || fallback?.demoUrl,
    overview: {
      what: overviewWhat,
      why: overviewWhy,
      who: overviewWho,
    },
    problem: hasDc ? row.problem : row.problem || fallback?.problem || row.shortDescription,
    solution: hasDc
      ? row.solution
      : row.solution || fallback?.solution || row.fullDescription || '',
    role: {
      title: hasDc ? row.role : row.role || fallback?.role.title || 'Developer',
      contributions: hasDc
        ? row.responsibilities
        : row.responsibilities.length > 0
          ? row.responsibilities
          : fallback?.role.contributions || [],
    },
    stackGroups,
    architecture,
    features,
    challenges,
    lessons: hasDc
      ? lessonsFromDb
      : lessonsFromDb.length > 0
        ? lessonsFromDb
        : fallback?.lessons || [],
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
    status: row.difficulty
      ? `${row.difficulty} · ${row.status || 'Completed'}`
      : fallback?.status || row.status || 'Completed',
    objective: row.objective || fallback?.objective || '',
    environment: {
      operatingSystems:
        row.operatingSystems.length > 0
          ? row.operatingSystems
          : fallback?.environment.operatingSystems || ['Linux'],
      virtualMachines: row.environment
        ? [row.environment]
        : fallback?.environment.virtualMachines || ['Local VM Lab'],
      tools:
        row.tools.length > 0
          ? row.tools
          : fallback?.environment.tools || [row.category],
    },
    diagram: {
      summary:
        row.diagramNotes ||
        fallback?.diagram.summary ||
        'Lab topology and component layout.',
      layers:
        diagramLayers.length > 0
          ? diagramLayers
          : fallback?.diagram.layers || [
              { label: 'Environment', nodes: [row.environment || row.category] },
            ],
    },
    procedure:
      row.procedure.length > 0 ? row.procedure : fallback?.procedure || [],
    configuration: {
      label: fallback?.configuration.label || 'Configuration & Commands',
      snippet: row.configSnippet || fallback?.configuration.snippet || '',
    },
    testing:
      testingLines.length > 0
        ? testingLines
        : fallback?.testing || ['Verified end-to-end lab behavior.'],
    results:
      testingLines.length > 0
        ? testingLines
        : fallback?.results || ['All lab objectives verified.'],
    troubleshooting: row.troubleshootingNotes
      ? [{ issue: 'Lab troubleshooting note', resolution: row.troubleshootingNotes }]
      : fallback?.troubleshooting || [],
    evidence:
      row.evidenceItems && row.evidenceItems.length > 0
        ? row.evidenceItems.map((item, idx) => ({
            caption: item.caption || `Lab evidence ${idx + 1}`,
            image: item.url,
            imageAlt: item.alt || `${row.title} evidence ${idx + 1}`,
          }))
        : row.diagramImage
          ? [
              {
                caption: `${row.title} diagram`,
                image: row.diagramImage,
                imageAlt: row.title,
              },
            ]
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
  const [projects, setProjects] = useState<Project[]>([])
  const [experiences, setExperiences] = useState<PublicExperience[]>([])
  const [education, setEducation] = useState<PublicEducation[]>([])
  const [skills, setSkills] = useState<PublicSkill[]>(DEFAULT_SKILLS)
  const [labs, setLabs] = useState<Lab[]>([])
  const [articles, setArticles] = useState<Article[]>([])
  const [certificates, setCertificates] = useState<CertificateRecord[]>([])
  const [profile, setProfile] = useState<PublicProfile>(DEFAULT_PROFILE)
  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_SETTINGS)
  const [synced, setSynced] = useState(false)
  const [status, setStatus] = useState<PortfolioLoadStatus>('loading')
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => {
    setError(null)
    setStatus('loading')
    setAttempt((n) => n + 1)
  }, [])

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    async function loadPublicPortfolio() {
      setStatus('loading')
      setError(null)

      const res = await apiRequest<PortfolioApiPayload>('/api/portfolio', {
        cache: 'no-store',
        timeoutMs: 12000,
        signal: controller.signal,
      })

      if (!active) return

      if (!res.ok || !res.data) {
        setError(
          res.ok
            ? 'Received an empty response from the portfolio API.'
            : res.error || 'Failed to load portfolio data from the database.',
        )
        setStatus('error')
        return
      }

      const data = res.data

      setProjects(
        Array.isArray(data.projects) ? data.projects.map(mapDbProject) : [],
      )

      setExperiences(
        Array.isArray(data.experiences)
          ? data.experiences.map((exp) => ({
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
            }))
          : [],
      )

      setEducation(
        Array.isArray(data.education)
          ? data.education.map((edu) => ({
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
            }))
          : [],
      )

      setSkills(
        Array.isArray(data.skills)
          ? data.skills.map((skill) => {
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
            })
          : [],
      )

      setLabs(Array.isArray(data.labs) ? data.labs.map(mapDbLab) : [])

      setArticles(
        Array.isArray(data.articles) ? data.articles.map(mapDbArticle) : [],
      )

      setCertificates(
        Array.isArray(data.certificates)
          ? data.certificates.filter((c) => c.isPublished)
          : [],
      )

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
      setStatus('ready')
    }

    void loadPublicPortfolio()

    return () => {
      active = false
      controller.abort()
    }
  }, [attempt])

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
      status,
      isLoading: status === 'loading',
      error,
      retry,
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
    [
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
      status,
      error,
      retry,
    ],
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
