'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react'
import {
  articles as initialArticles,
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
import { labs as initialLabs } from '@/data/labs'
import { projects as initialProjects } from '@/data/projects'
import { apiRequest } from '@/lib/api'
import { detectMediaFileType, resolveUploadMimeType } from '@/lib/media-upload'

export type ContentStatus = 'Published' | 'Draft' | 'Archived'

export type ProjectVisibility = 'Public' | 'Unlisted' | 'Private'

export type EmploymentType = 'Internship' | 'Freelance' | 'Project' | 'Volunteer'

export type AdminExperience = {
  id: string
  position: string
  organization: string
  employmentType: EmploymentType
  location: string
  startDate: string
  endDate: string
  currentlyWorking: boolean
  description: string
  responsibilities: string[]
  achievements: string[]
  technologies: string[]
  companyLogo: string
  displayOrder: number
  status: ContentStatus
  updatedAt: string
}

export type AdminEducation = {
  id: string
  institution: string
  degree: string
  location: string
  startDate: string
  endDate: string
  currentlyEnrolled: boolean
  description: string
  achievements: string[]
  schoolLogo: string
  displayOrder: number
  status: ContentStatus
  updatedAt: string
}

export const SKILL_CATEGORIES = [
  'Backend Development',
  'Frontend Development',
  'Databases',
  'IT Support',
  'Networking',
  'Systems Administration',
  'Cloud & Infrastructure',
  'Security',
  'Tools & Platforms',
] as const

export type SkillCategory = (typeof SKILL_CATEGORIES)[number]

export const SKILL_LEVELS = [
  'Project Experience',
  'Hands-on Practice',
  'Learning / Labs',
  'Familiar',
] as const

export type SkillExperienceLevel = (typeof SKILL_LEVELS)[number]

export type AdminSkill = {
  id: string
  name: string
  category: SkillCategory
  icon: string
  level: SkillExperienceLevel
  description: string
  relatedProjectId: string
  relatedProjectIds?: string[]
  relatedLabId: string
  relatedLabIds?: string[]
  displayOrder: number
  visible: boolean
  updatedAt: string
}

export const LAB_CATEGORIES = [
  'Networking',
  'Linux',
  'Systems',
  'Security',
  'Cloud & Infrastructure',
] as const

export type LabCategory = (typeof LAB_CATEGORIES)[number]

export type LabDifficulty = '' | 'Beginner' | 'Intermediate' | 'Advanced'

export type AdminLab = {
  id: string
  title: string
  slug: string
  category: LabCategory
  objective: string
  environment: string
  operatingSystems: string[]
  tools: string[]
  difficulty: LabDifficulty
  diagramNotes: string
  diagramImage: string
  procedure: string[]
  configSnippet: string
  screenshots: string[]
  testingAndResults: string
  troubleshootingNotes: string
  lessonsLearned: string[]
  relatedSkillIds: string[]
  visibility: ProjectVisibility
  status: ContentStatus
  updatedAt: string
}

export type AdminArticle = {
  id: string
  title: string
  slug: string
  excerpt: string
  coverImage: string
  content: string
  category: ArticleCategory
  tags: string[]
  status: ContentStatus
  publishDate: string
  seoTitle: string
  seoDescription: string
  updatedAt: string
}

export const MEDIA_FOLDERS = [
  'Projects',
  'Profile',
  'Resume',
  'Experience',
  'Education',
  'Skills',
  'Labs',
  'Blog',
  'Certificates',
  'Settings',
] as const

export type MediaFolder = (typeof MEDIA_FOLDERS)[number]
export type MediaFileType =
  | 'SVG'
  | 'PNG'
  | 'JPEG'
  | 'WebP'
  | 'GIF'
  | 'PDF'
  | 'Image'

export type AdminCertificate = CertificateRecord

export type AdminMediaAsset = {
  id: string
  fileName: string
  url: string
  folder: MediaFolder
  fileType: MediaFileType
  sizeBytes: number
  dimensions: string
  uploadedAt: string
}

export type ProjectDetailContent = {
  categoryLabel?: string
  overviewWhat?: string
  overviewWhy?: string
  overviewWho?: string
  technologies?: string[]
  stackGroups?: Array<{ group: string; items: string[] }>
  architectureSummary?: string
  architectureLayers?: Array<{ label: string; nodes: string[] }>
  features?: Array<{
    title: string
    description: string
    image: string
    imageAlt?: string
  }>
  challenges?: Array<{ challenge: string; solution: string }>
  lessons?: string[]
}

export type AdminProject = {
  id: string
  title: string
  slug: string
  shortDescription: string
  fullDescription: string
  problem: string
  solution: string
  role: string
  responsibilities: string[]
  technologies: string[]
  coverImage: string
  gallery: string[]
  demoUrl: string
  repoUrl: string
  challengesAndLessons: string
  architectureNotes: string
  architectureImage: string
  detailContent?: ProjectDetailContent
  status: ContentStatus
  featured: boolean
  category: 'Web' | 'Backend' | 'Systems' | 'Networking' | 'Security'
  displayOrder: number
  visibility: ProjectVisibility
  updatedAt: string
}

export type CollectionKey =
  | 'projects'
  | 'experience'
  | 'education'
  | 'skills'
  | 'labs'
  | 'blog'
  | 'media'

export type CmsItem = {
  id: string
  title: string
  subtitle: string
  category: string
  status: ContentStatus
  updatedAt: string
  notes: string
}

export type CmsMessage = {
  id: string
  name: string
  email: string
  subject: string
  body: string
  receivedAt: string
  read: boolean
  archived: boolean
  spam: boolean
}

export type ActivityEntry = {
  id: string
  action: string
  target: string
  timestamp: string
}

export type SocialLinkEntry = {
  label: string
  url: string
}

export type AdminProfile = {
  fullName: string
  professionalTitle: string
  headline: string
  shortIntroduction: string
  aboutMe: string
  email: string
  location: string
  availability: string
  photoUrl: string
  photoMediaId: string
  githubUrl: string
  linkedinUrl: string
  otherLinks: SocialLinkEntry[]
  resumeMediaId: string
  resumeFileName: string
  resumeFileUrl: string
}

export type SiteSettings = {
  // General
  websiteName: string
  siteTitle: string
  websiteDescription: string
  websiteUrl: string
  timezone: string
  maintenanceMode: boolean
  // Appearance
  accentColor: string
  defaultTheme: 'light' | 'dark'
  logoUrl: string
  faviconUrl: string
  lanyardPhotoUrl: string
  aboutPhotoUrl: string
  // About & Logo Loop
  aboutContent: AboutPageContent
  techLogos: TechLogoEntry[]
  // Homepage
  heroTitle: string
  heroDescription: string
  featuredProjectIds: string[]
  sectionVisibility: {
    highlights: boolean
    projects: boolean
    skills: boolean
    experience: boolean
    contact: boolean
    availabilityBadge: boolean
  }
  ctaText: string
  // SEO
  seoMetaTitle: string
  seoMetaDescription: string
  ogImageUrl: string
  socialShareHandle: string
  // Social Links
  githubUrl: string
  linkedinUrl: string
  otherSocials: SocialLinkEntry[]
}

type AdminState = {
  projects: AdminProject[]
  experiences: AdminExperience[]
  education: AdminEducation[]
  skills: AdminSkill[]
  labs: AdminLab[]
  articles: AdminArticle[]
  certificates: AdminCertificate[]
  media: AdminMediaAsset[]
  collections: Record<CollectionKey, CmsItem[]>
  messages: CmsMessage[]
  activity: ActivityEntry[]
  profile: AdminProfile
  settings: SiteSettings
}

const STORAGE_KEY = 'edmark-portfolio-admin-cms-v12'

function toMediaCmsItem(asset: AdminMediaAsset): CmsItem {
  return {
    id: asset.id,
    title: asset.fileName,
    subtitle: asset.url,
    category: asset.folder,
    status: 'Published',
    updatedAt: asset.uploadedAt,
    notes: `${asset.fileType} · ${asset.dimensions}`,
  }
}

async function uploadMediaFile(file: File, folder: MediaFolder) {
  const mimeType = resolveUploadMimeType(file)
  if (!mimeType) {
    throw new Error('Could not determine file MIME type. Please upload a standard image or PDF file.')
  }
  const uploadResult = await apiRequest<{
    uploadUrl: string
    storageKey: string
  }>('/api/media/upload-url', {
    method: 'POST',
    body: JSON.stringify({
      fileName: file.name,
      mimeType,
      sizeBytes: file.size,
      folder,
    }),
  })
  if (!uploadResult.ok) throw new Error(uploadResult.error)

  const blobResponse = await fetch(uploadResult.data.uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': mimeType },
    body: file,
  })
  if (!blobResponse.ok) {
    throw new Error(
      `Vercel Blob upload failed (${blobResponse.status}). Please retry or check storage configuration.`,
    )
  }

  return {
    mimeType,
    storageKey: uploadResult.data.storageKey,
  }
}

function createInitialMedia(): AdminMediaAsset[] {
  return [
    {
      id: 'media-portrait',
      fileName: 'portrait-placeholder.svg',
      url: '/art/portrait-placeholder.svg',
      folder: 'Profile',
      fileType: 'SVG',
      sizeBytes: 4820,
      dimensions: '800 × 1000',
      uploadedAt: '2026-12-01',
    },
    {
      id: 'media-project-one',
      fileName: 'project-one.svg',
      url: '/art/project-one.svg',
      folder: 'Projects',
      fileType: 'SVG',
      sizeBytes: 6140,
      dimensions: '1200 × 750',
      uploadedAt: '2026-12-01',
    },
    {
      id: 'media-project-two',
      fileName: 'project-two.svg',
      url: '/art/project-two.svg',
      folder: 'Projects',
      fileType: 'SVG',
      sizeBytes: 5490,
      dimensions: '1200 × 750',
      uploadedAt: '2026-11-30',
    },
    {
      id: 'media-project-three',
      fileName: 'project-three.svg',
      url: '/art/project-three.svg',
      folder: 'Labs',
      fileType: 'SVG',
      sizeBytes: 5830,
      dimensions: '1200 × 750',
      uploadedAt: '2026-11-29',
    },
    {
      id: 'media-moment-01',
      fileName: 'moment-01.svg',
      url: '/art/moment-01.svg',
      folder: 'Blog',
      fileType: 'SVG',
      sizeBytes: 3920,
      dimensions: '960 × 640',
      uploadedAt: '2026-11-26',
    },
    {
      id: 'media-moment-02',
      fileName: 'moment-02.svg',
      url: '/art/moment-02.svg',
      folder: 'Experience',
      fileType: 'SVG',
      sizeBytes: 4110,
      dimensions: '960 × 640',
      uploadedAt: '2026-11-24',
    },
  ]
}

function toArticleCmsItem(article: AdminArticle): CmsItem {
  return {
    id: article.id,
    title: article.title,
    subtitle: article.excerpt,
    category: article.category,
    status: article.status,
    updatedAt: article.updatedAt,
    notes: article.seoDescription,
  }
}

function createInitialArticles(): AdminArticle[] {
  return [
    ...initialArticles.map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt,
      coverImage: a.coverImage,
      content: a.content,
      category: a.category,
      tags: a.tags,
      status: 'Published' as ContentStatus,
      publishDate: a.publishedAt,
      seoTitle: a.seoTitle,
      seoDescription: a.seoDescription,
      updatedAt: a.publishedAt,
    })),
    {
      id: 'draft-siem-alerts',
      title: 'Setting Up My First SIEM Alert Rules',
      slug: 'setting-up-my-first-siem-alert-rules',
      excerpt: 'Draft notes on writing basic failed-login detection rules in a virtual lab.',
      coverImage: '/art/project-two.svg',
      content: '## Overview\n\nDocumenting how I forwarded Linux SSH auth logs and tested basic threshold alerts.',
      category: 'Security',
      tags: ['SIEM', 'Security', 'Linux', 'Logs'],
      status: 'Draft',
      publishDate: '2026-12-01',
      seoTitle: 'Setting Up My First SIEM Alert Rules — Edmark',
      seoDescription: 'Beginner SIEM detection lab notes.',
      updatedAt: '2026-12-01',
    },
  ]
}

function toLabCmsItem(lab: AdminLab): CmsItem {
  return {
    id: lab.id,
    title: lab.title,
    subtitle: lab.objective,
    category: lab.category,
    status: lab.status,
    updatedAt: lab.updatedAt,
    notes: lab.environment,
  }
}

function createInitialLabs(): AdminLab[] {
  const seeded: AdminLab[] = initialLabs.map((l, idx) => ({
    id: l.id,
    title: l.title,
    slug: l.id,
    category:
      l.filters[0] === 'Networking'
        ? 'Networking'
        : l.filters[0] === 'Security'
          ? 'Security'
          : 'Systems',
    objective: l.objective,
    environment: l.environment.virtualMachines.join(', '),
    operatingSystems: l.environment.operatingSystems,
    tools: l.environment.tools,
    difficulty: idx === 0 ? 'Beginner' : 'Intermediate',
    diagramNotes: l.diagram.layers
      .map((layer) => `${layer.label}: ${layer.nodes.join(', ')}`)
      .join('\n'),
    diagramImage: '',
    procedure: l.procedure,
    configSnippet: l.configuration.snippet,
    screenshots: l.evidence.map((e) => e.image),
    testingAndResults: [...l.testing, ...l.results].join('\n'),
    troubleshootingNotes: l.troubleshooting
      .map((t) => `Issue: ${t.issue}\nFix: ${t.resolution}`)
      .join('\n\n'),
    lessonsLearned: l.lessonsLearned,
    relatedSkillIds:
      idx === 0
        ? ['skill-networking']
        : idx === 1
          ? ['skill-linux', 'skill-windows-support']
          : ['skill-siem', 'skill-linux'],
    visibility: idx === 0 ? 'Public' : 'Private',
    status: idx === 0 ? 'Published' : 'Draft',
    updatedAt: '2026-12-01',
  }))

  return seeded
}

function toSkillCmsItem(skill: AdminSkill): CmsItem {
  return {
    id: skill.id,
    title: skill.name,
    subtitle: skill.level,
    category: skill.category,
    status: skill.visible ? 'Published' : 'Draft',
    updatedAt: skill.updatedAt,
    notes: skill.description,
  }
}

function createInitialSkills(): AdminSkill[] {
  return [
    {
      id: 'skill-nodejs',
      name: 'Node.js',
      category: 'Backend Development',
      icon: '',
      level: 'Project Experience',
      description: 'Used for backend APIs, application logic, integrations, and real-time functionality.',
      relatedProjectId: 'ensemble',
      relatedLabId: '',
      displayOrder: 1,
      visible: true,
      updatedAt: '2026-12-01',
    },
    {
      id: 'skill-postgresql',
      name: 'PostgreSQL',
      category: 'Databases',
      icon: '',
      level: 'Project Experience',
      description: 'Designed relational schemas, migrations, and indexed queries for backend apps.',
      relatedProjectId: 'backend-api-services',
      relatedLabId: '',
      displayOrder: 2,
      visible: true,
      updatedAt: '2026-12-01',
    },
    {
      id: 'skill-react',
      name: 'React & TypeScript',
      category: 'Frontend Development',
      icon: '',
      level: 'Project Experience',
      description: 'Built component-based interfaces, routing, and CMS workspaces.',
      relatedProjectId: 'ensemble',
      relatedLabId: '',
      displayOrder: 3,
      visible: true,
      updatedAt: '2026-12-01',
    },
    {
      id: 'skill-networking',
      name: 'Networking (TCP/IP, VLANs, Routing)',
      category: 'Networking',
      icon: '',
      level: 'Hands-on Practice',
      description: 'Practiced network configuration, subnetting, VLANs, routing, and troubleshooting.',
      relatedProjectId: 'networking-labs',
      relatedLabId: 'vlan-routing-lab',
      displayOrder: 4,
      visible: true,
      updatedAt: '2026-12-01',
    },
    {
      id: 'skill-linux',
      name: 'Linux',
      category: 'Systems Administration',
      icon: '',
      level: 'Learning / Labs',
      description: 'Users, permissions, systemd services, shell workflows, and log inspection.',
      relatedProjectId: '',
      relatedLabId: 'windows-linux-administration',
      displayOrder: 5,
      visible: true,
      updatedAt: '2026-12-01',
    },
    {
      id: 'skill-windows-support',
      name: 'Windows & IT Support',
      category: 'IT Support',
      icon: '',
      level: 'Project Experience',
      description: 'Workstation troubleshooting, Office 365, printers, CCTV, and hardware diagnostics.',
      relatedProjectId: 'it-support-systems',
      relatedLabId: 'windows-linux-administration',
      displayOrder: 6,
      visible: true,
      updatedAt: '2026-12-01',
    },
    {
      id: 'skill-siem',
      name: 'Log Analysis & SIEM Fundamentals',
      category: 'Security',
      icon: '',
      level: 'Learning / Labs',
      description: 'Inspecting authentication logs, VM lab monitoring, and basic alert triage.',
      relatedProjectId: 'security-monitoring-labs',
      relatedLabId: 'log-monitoring-siem-lab',
      displayOrder: 7,
      visible: true,
      updatedAt: '2026-12-01',
    },
    {
      id: 'skill-docker-git',
      name: 'Docker & Git',
      category: 'Tools & Platforms',
      icon: '',
      level: 'Hands-on Practice',
      description: 'Containerized local databases, branching workflows, and deployment tooling.',
      relatedProjectId: 'backend-api-services',
      relatedLabId: '',
      displayOrder: 8,
      visible: true,
      updatedAt: '2026-12-01',
    },
  ]
}

export function formatEducationPeriod(
  edu: Pick<AdminEducation, 'startDate' | 'endDate' | 'currentlyEnrolled'>,
) {
  if (edu.currentlyEnrolled && !edu.endDate) {
    return `${edu.startDate || 'Start'}–Present`
  }
  if (!edu.endDate || edu.startDate === edu.endDate) {
    return edu.startDate || '—'
  }
  return `${edu.startDate}–${edu.endDate}`
}

function toEducationCmsItem(edu: AdminEducation): CmsItem {
  return {
    id: edu.id,
    title: edu.institution,
    subtitle: `${edu.degree} · ${formatEducationPeriod(edu)}`,
    category: 'Education',
    status: edu.status,
    updatedAt: edu.updatedAt,
    notes: edu.description,
  }
}

function createInitialEducation(): AdminEducation[] {
  return [
    {
      id: 'ctu-bsit',
      institution: 'Cebu Technological University',
      degree: 'Bachelor of Science in Information Technology',
      location: 'Cebu, Philippines',
      startDate: '2023',
      endDate: '2027',
      currentlyEnrolled: true,
      description:
        'Coursework and hands-on labs in software development, database systems, networking, systems administration, and IT support.',
      achievements: ['Capstone Project Manager — Ensemble Platform'],
      schoolLogo: '',
      displayOrder: 1,
      status: 'Published',
      updatedAt: '2026-11-18',
    },
  ]
}

export function formatExperiencePeriod(exp: Pick<AdminExperience, 'startDate' | 'endDate' | 'currentlyWorking'>) {
  if (exp.currentlyWorking) {
    return `${exp.startDate || 'Start'}–Present`
  }
  if (!exp.endDate || exp.startDate === exp.endDate) {
    return exp.startDate || '—'
  }
  return `${exp.startDate}–${exp.endDate}`
}

function toExperienceCmsItem(exp: AdminExperience): CmsItem {
  return {
    id: exp.id,
    title: exp.position,
    subtitle: `${exp.organization} · ${formatExperiencePeriod(exp)}`,
    category: exp.employmentType,
    status: exp.status,
    updatedAt: exp.updatedAt,
    notes: exp.description,
  }
}

function createInitialExperiences(): AdminExperience[] {
  return [
    {
      id: 'msy-internship',
      position: 'IT Support Intern',
      organization: 'MSY Corporation',
      employmentType: 'Internship',
      location: 'Cebu, Philippines',
      startDate: '2023',
      endDate: '2023',
      currentlyWorking: false,
      description:
        'Supported employees with day-to-day workstation, software, hardware, and network issues while assisting with cloud migration tasks.',
      responsibilities: [
        'Troubleshooting employee computers',
        'Windows and software support',
        'Network connectivity',
        'Printer, CCTV, and hardware support',
        'Office 365 support',
        'Cloud migration assistance',
      ],
      achievements: [
        'Helped document recurring workstation and printer troubleshooting steps for faster resolution.',
      ],
      technologies: ['Windows', 'Office 365', 'Networking', 'Hardware', 'CCTV'],
      companyLogo: '',
      displayOrder: 1,
      status: 'Published',
      updatedAt: '2026-11-20',
    },
    {
      id: 'freelance-mc',
      position: 'Freelance Minecraft Configurator',
      organization: 'Freelance',
      employmentType: 'Freelance',
      location: 'Remote',
      startDate: '2024',
      endDate: '2025',
      currentlyWorking: false,
      description:
        'Configured custom game servers based on client specifications, resolved plugin conflicts, and tuned server settings.',
      responsibilities: [
        'Server configuration',
        'Client requirements',
        'Technical problem solving',
      ],
      achievements: [],
      technologies: ['YAML', 'JSON', 'Linux', 'Server Administration'],
      companyLogo: '',
      displayOrder: 2,
      status: 'Published',
      updatedAt: '2026-11-20',
    },
    {
      id: 'ensemble-pm',
      position: 'Project Manager',
      organization: 'Ensemble',
      employmentType: 'Project',
      location: 'Cebu Technological University',
      startDate: '2025',
      endDate: '2026',
      currentlyWorking: false,
      description:
        'Coordinated capstone project development and teamwork while contributing backend features across auth, real-time chat, RAG, KYC, and payments.',
      responsibilities: [
        'Coordinating project development and team work',
        'Backend API architecture and database modeling',
        'Milestone tracking and sprint reviews',
      ],
      achievements: [
        'Delivered full-stack capstone platform integrating real-time chat, KYC, and payment webhooks.',
      ],
      technologies: ['Node.js', 'Express', 'PostgreSQL', 'React', 'WebSockets'],
      companyLogo: '',
      displayOrder: 3,
      status: 'Published',
      updatedAt: '2026-11-25',
    },
  ]
}

function toProjectCmsItem(p: AdminProject): CmsItem {
  return {
    id: p.id,
    title: p.title,
    subtitle: p.shortDescription,
    category: p.category,
    status: p.status,
    updatedAt: p.updatedAt,
    notes: p.fullDescription,
  }
}

function createInitialProjects(): AdminProject[] {
  const seeded: AdminProject[] = initialProjects.map((p, index) => ({
    id: p.id,
    title: p.title,
    slug: p.id,
    shortDescription: p.subtitle,
    fullDescription: `${p.overview.what}\n\n${p.overview.why}`,
    problem: p.problem,
    solution: p.solution,
    role: p.role.title,
    responsibilities: p.role.contributions,
    technologies: p.techStack,
    coverImage: p.image,
    gallery: p.features ? p.features.map((f) => f.image) : [],
    demoUrl: p.demoUrl ?? '',
    repoUrl: p.githubUrl ?? '',
    challengesAndLessons: [
      ...(p.challenges ?? []).map((c) => `Challenge: ${c.challenge}\nSolution: ${c.solution}`),
      ...p.lessons.map((l) => `Lesson: ${l}`),
    ].join('\n\n'),
    architectureNotes: p.architecture
      ? p.architecture.layers.map((l) => `${l.label}: ${l.nodes.join(', ')}`).join('\n')
      : '',
    architectureImage: '',
    status: 'Published',
    featured: Boolean(p.featured),
    category: p.filter,
    displayOrder: index + 1,
    visibility: 'Public',
    updatedAt: '2026-12-01',
  }))

  return [
    ...seeded,
    {
      id: 'home-lab-automation',
      title: 'Home Lab Automation Scripts',
      slug: 'home-lab-automation',
      shortDescription: 'Ansible and shell helpers for repeatable VM provisioning',
      fullDescription: 'Lightweight automation scripts for spinning up local Linux and networking lab VMs.',
      problem: 'Rebuilding lab VMs manually after experiments takes too long and introduces drift.',
      solution: 'Scripted base packages, SSH config, and snapshot steps into repeatable setup helpers.',
      role: 'Systems Learner',
      responsibilities: ['Shell provisioning scripts', 'VM snapshot workflow', 'Lab documentation'],
      technologies: ['Linux', 'Bash', 'Virtualization', 'Docker'],
      coverImage: '/art/project-three.svg',
      gallery: [],
      demoUrl: '',
      repoUrl: 'https://github.com/your-username/homelab-scripts',
      challengesAndLessons: 'Lesson: Idempotent scripts are much safer to re-run than one-off command lists.',
      architectureNotes: 'Host Hypervisor: VirtualBox / VMware\nProvisioning: Bash & Cloud-Init\nGuests: Ubuntu Lab VMs',
      architectureImage: '',
      status: 'Draft',
      featured: false,
      category: 'Systems',
      displayOrder: seeded.length + 1,
      visibility: 'Private',
      updatedAt: '2026-11-28',
    },
    {
      id: 'legacy-portfolio-v1',
      title: 'Portfolio v1 Archive',
      slug: 'legacy-portfolio-v1',
      shortDescription: 'Earlier personal site iteration archived after v2 redesign',
      fullDescription: 'First version of the personal portfolio site before moving to Minimalism & Swiss Style.',
      problem: 'Needed a clearer technical structure for projects, labs, and experience.',
      solution: 'Superseded by the v2 Swiss Style architecture and lightweight CMS.',
      role: 'Developer',
      responsibilities: ['Initial layout', 'Responsive CSS', 'Static deployment'],
      technologies: ['React', 'TypeScript', 'CSS'],
      coverImage: '/art/project-one.svg',
      gallery: [],
      demoUrl: '',
      repoUrl: '',
      challengesAndLessons: 'Lesson: Structuring content around real technical evidence beats decorative effects.',
      architectureNotes: '',
      architectureImage: '',
      status: 'Archived',
      featured: false,
      category: 'Web',
      displayOrder: seeded.length + 2,
      visibility: 'Unlisted',
      updatedAt: '2026-08-15',
    },
  ]
}

function createInitialState(): AdminState {
  const initialAdminProjects = createInitialProjects()
  const initialAdminExperiences = createInitialExperiences()
  const initialAdminEducation = createInitialEducation()
  const initialAdminSkills = createInitialSkills()
  const initialAdminLabs = createInitialLabs()
  const initialAdminArticles = createInitialArticles()
  const initialAdminMedia = createInitialMedia()
  return {
    projects: initialAdminProjects,
    experiences: initialAdminExperiences,
    education: initialAdminEducation,
    skills: initialAdminSkills,
    labs: initialAdminLabs,
    articles: initialAdminArticles,
    certificates: initialCertificates,
    media: initialAdminMedia,
    collections: {
      projects: initialAdminProjects.map(toProjectCmsItem),
      experience: initialAdminExperiences.map(toExperienceCmsItem),
      education: initialAdminEducation.map(toEducationCmsItem),
      skills: initialAdminSkills.map(toSkillCmsItem),
      labs: initialAdminLabs.map(toLabCmsItem),
      blog: initialAdminArticles.map(toArticleCmsItem),
      media: initialAdminMedia.map(toMediaCmsItem),
    },
    messages: [
      {
        id: 'msg-1',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@example-tech.com',
        subject: 'Junior IT Position',
        body: 'Hi Edmark, we reviewed your portfolio, MSY Corporation internship experience, and the Ensemble case study. Would you be available for a 20-minute introductory call next week regarding our Junior IT / Support role?',
        receivedAt: '2026-12-01 14:20',
        read: false,
        archived: false,
        spam: false,
      },
      {
        id: 'msg-2',
        name: 'John Rivera',
        email: 'john.rivera@example.com',
        subject: 'Portfolio Inquiry',
        body: 'Thanks for sharing the troubleshooting note on trunk mode in your VLAN & Routing Lab! Did you test router-on-a-stick with DHCP relay as well?',
        receivedAt: '2026-11-30 09:45',
        read: false,
        archived: false,
        spam: false,
      },
      {
        id: 'msg-3',
        name: 'Mark Santos',
        email: 'mark.santos@example.org',
        subject: 'Project Inquiry',
        body: 'Hello Edmark, we saw your Node.js and PostgreSQL backend projects and wanted to ask if you are open to collaborating on a small internal inventory tool.',
        receivedAt: '2026-11-28 16:10',
        read: false,
        archived: false,
        spam: false,
      },
      {
        id: 'msg-4',
        name: 'Capstone Advisor',
        email: 'advisor@ctu.example.edu',
        subject: 'Final presentation deck reminder',
        body: 'Please make sure the Ensemble architecture diagram and backend demo links are finalized before the panel review.',
        receivedAt: '2026-11-24 10:15',
        read: true,
        archived: true,
        spam: false,
      },
    ],
    activity: [
      {
        id: 'act-1',
        action: 'Updated project',
        target: 'Ensemble',
        timestamp: 'Today · 06:45',
      },
      {
        id: 'act-2',
        action: 'Published article',
        target: 'My Layer-by-Layer IT Troubleshooting Checklist',
        timestamp: 'Yesterday · 18:10',
      },
      {
        id: 'act-3',
        action: 'Added lab draft',
        target: 'Linux DNS & DHCP Lab',
        timestamp: 'Nov 30 · 21:05',
      },
      {
        id: 'act-4',
        action: 'Updated experience',
        target: 'IT Support Intern — MSY Corporation',
        timestamp: 'Nov 28 · 11:30',
      },
    ],
    profile: {
      fullName: 'Edmark',
      professionalTitle: 'Software Developer · IT Support · Systems',
      headline:
        'I build software, troubleshoot systems, and turn technical problems into solutions.',
      shortIntroduction:
        'I’m interested in software development, IT support, and the systems that help people get things done.',
      aboutMe:
        'I’m an IT student and developer at Cebu Technological University focused on building practical software, supporting workstations and networks, and learning hands-on systems administration.',
      email: 'your.email@example.com',
      location: 'Cebu, Philippines',
      availability: 'Open to opportunities · Entry-level / Fresh Graduate',
      photoUrl: '/art/portrait-placeholder.svg',
      photoMediaId: '',
      githubUrl: 'https://github.com/your-username',
      linkedinUrl: 'https://www.linkedin.com/in/your-profile/',
      otherLinks: [],
      resumeMediaId: '',
      resumeFileName: '',
      resumeFileUrl: '',
    },
    settings: {
      websiteName: 'Edmark Talingting',
      siteTitle: 'Personal Portfolio',
      websiteDescription: 'Portfolio and technical projects',
      websiteUrl: 'https://edmark.dev',
      timezone: 'Asia/Manila',
      maintenanceMode: false,
      accentColor: '#B38B6D',
      defaultTheme: 'light',
      logoUrl: '/icon.svg',
      faviconUrl: '/icon.svg',
      lanyardPhotoUrl: '/art/portrait-placeholder.svg',
      aboutPhotoUrl: '/art/portrait-placeholder.svg',
      aboutContent: DEFAULT_ABOUT_CONTENT,
      techLogos: DEFAULT_TECH_LOGOS,
      heroTitle:
        'I build software, troubleshoot systems, and turn technical problems into solutions.',
      heroDescription:
        'I’m interested in software development, IT support, and the systems that help people get things done.',
      featuredProjectIds: [
        'ensemble',
        'backend-api-services',
        'it-support-systems',
      ],
      sectionVisibility: {
        highlights: true,
        projects: true,
        skills: true,
        experience: true,
        contact: true,
        availabilityBadge: true,
      },
      ctaText: 'View My Projects',
      seoMetaTitle: 'Edmark Talingting — Personal Portfolio',
      seoMetaDescription:
        'Software development, IT support, networking, and systems portfolio by Edmark Talingting.',
      ogImageUrl: '/art/project-one.svg',
      socialShareHandle: '@edmark',
      githubUrl: 'https://github.com/your-username',
      linkedinUrl: 'https://www.linkedin.com/in/your-profile/',
      otherSocials: [],
    },
  }
}

export type DbSyncStatus = 'connecting' | 'connected' | 'offline'

type AdminContextValue = {
  state: AdminState
  dbStatus: DbSyncStatus
  dbError: string | null
  syncFromDatabase: () => Promise<void>
  createProject: (
    project: Omit<AdminProject, 'id' | 'updatedAt'>,
  ) => Promise<AdminProject>
  updateProject: (
    id: string,
    updates: Partial<Omit<AdminProject, 'id'>>,
  ) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  createExperience: (
    exp: Omit<AdminExperience, 'id' | 'updatedAt'>,
  ) => Promise<AdminExperience>
  updateExperience: (
    id: string,
    updates: Partial<Omit<AdminExperience, 'id'>>,
  ) => Promise<void>
  deleteExperience: (id: string) => Promise<void>
  createEducation: (
    edu: Omit<AdminEducation, 'id' | 'updatedAt'>,
  ) => Promise<AdminEducation>
  updateEducation: (
    id: string,
    updates: Partial<Omit<AdminEducation, 'id'>>,
  ) => Promise<void>
  deleteEducation: (id: string) => Promise<void>
  createSkill: (
    skill: Omit<AdminSkill, 'id' | 'updatedAt'>,
  ) => Promise<AdminSkill>
  updateSkill: (
    id: string,
    updates: Partial<Omit<AdminSkill, 'id'>>,
  ) => Promise<void>
  deleteSkill: (id: string) => Promise<void>
  createLab: (lab: Omit<AdminLab, 'id' | 'updatedAt'>) => Promise<AdminLab>
  updateLab: (
    id: string,
    updates: Partial<Omit<AdminLab, 'id'>>,
  ) => Promise<void>
  deleteLab: (id: string) => Promise<void>
  createArticle: (
    article: Omit<AdminArticle, 'id' | 'updatedAt'>,
  ) => Promise<AdminArticle>
  updateArticle: (
    id: string,
    updates: Partial<Omit<AdminArticle, 'id'>>,
  ) => Promise<void>
  deleteArticle: (id: string) => Promise<void>
  createCertificate: (
    cert: Omit<AdminCertificate, 'id' | 'createdAt' | 'updatedAt'>,
  ) => Promise<AdminCertificate>
  updateCertificate: (
    id: string,
    updates: Partial<Omit<AdminCertificate, 'id'>>,
  ) => Promise<void>
  deleteCertificate: (id: string) => Promise<void>
  createMediaAsset: (
    asset: Omit<AdminMediaAsset, 'id' | 'uploadedAt'>,
    file: File,
  ) => Promise<AdminMediaAsset>
  replaceMediaAsset: (
    id: string,
    file: File,
    dimensions: string,
  ) => Promise<void>
  updateMediaAsset: (
    id: string,
    updates: Partial<Omit<AdminMediaAsset, 'id'>>,
  ) => Promise<void>
  deleteMediaAsset: (id: string) => Promise<void>
  createItem: (
    collection: CollectionKey,
    item: Omit<CmsItem, 'id' | 'updatedAt'>,
  ) => void
  updateItem: (
    collection: CollectionKey,
    id: string,
    updates: Partial<Omit<CmsItem, 'id'>>,
  ) => void
  deleteItem: (collection: CollectionKey, id: string) => void
  toggleMessageRead: (id: string) => Promise<void>
  markMessageRead: (id: string, read: boolean) => Promise<void>
  toggleMessageArchive: (id: string) => Promise<void>
  toggleMessageSpam: (id: string) => Promise<void>
  deleteMessage: (id: string) => Promise<void>
  updateProfile: (profile: AdminProfile) => Promise<void>
  updateSettings: (
    settings: Partial<SiteSettings>,
    activityLabel?: string,
  ) => Promise<void>
  resetDemoData: () => void
}

const AdminStoreContext = createContext<AdminContextValue | null>(null)

function todayStamp() {
  return new Date().toISOString().slice(0, 10)
}

function nowLabel() {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `Just now · ${hh}:${mm}`
}

export function AdminStoreProvider({
  children,
  onUnauthorized,
}: PropsWithChildren<{ onUnauthorized?: () => void }>) {
  const [dbStatus, setDbStatus] = useState<DbSyncStatus>('connecting')
  const [dbError, setDbError] = useState<string | null>(null)
  const [state, setState] = useState<AdminState>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        return JSON.parse(saved) as AdminState
      }
    } catch {
      // Fallback to initial seed
    }
    return createInitialState()
  })

  function applyBootstrapData(d: {
    projects: AdminProject[]
    experiences: AdminExperience[]
    education: AdminEducation[]
    skills: AdminSkill[]
    labs: AdminLab[]
    articles: AdminArticle[]
    certificates?: AdminCertificate[]
    media: AdminMediaAsset[]
    messages: CmsMessage[]
    activity: ActivityEntry[]
    profile: AdminProfile | null
    settingsMap: Record<string, unknown>
  }) {
    setDbStatus('connected')
    setDbError(null)
    setState((prev) => {
      const nextProjects = d.projects
      const nextExperiences = d.experiences
      const nextEducation = d.education
      const nextSkills = d.skills
      const nextLabs = d.labs
      const nextArticles = d.articles
      const nextCertificates = Array.isArray(d.certificates)
        ? d.certificates
        : prev.certificates
      const nextMedia = d.media
      const mergedSettings: SiteSettings = {
        ...prev.settings,
        ...(d.settingsMap as Partial<SiteSettings>),
      }

      return {
        projects: nextProjects,
        experiences: nextExperiences,
        education: nextEducation,
        skills: nextSkills,
        labs: nextLabs,
        articles: nextArticles,
        certificates: nextCertificates,
        media: nextMedia,
        collections: {
          projects: nextProjects.map(toProjectCmsItem),
          experience: nextExperiences.map(toExperienceCmsItem),
          education: nextEducation.map(toEducationCmsItem),
          skills: nextSkills.map(toSkillCmsItem),
          labs: nextLabs.map(toLabCmsItem),
          blog: nextArticles.map(toArticleCmsItem),
          media: nextMedia.map(toMediaCmsItem),
        },
        messages: d.messages,
        activity: d.activity.length > 0 ? d.activity : prev.activity,
        profile: d.profile ? { ...prev.profile, ...d.profile } : prev.profile,
        settings: mergedSettings,
      }
    })
  }

  async function syncFromDatabase() {
    setDbStatus('connecting')
    setDbError(null)
    const res = await apiRequest<Parameters<typeof applyBootstrapData>[0]>(
      '/api/admin/bootstrap',
    )
    if (!res.ok) {
      if (res.status === 401) {
        onUnauthorized?.()
        return
      }
      setDbError(res.error || 'Could not connect to PostgreSQL.')
      setDbStatus('offline')
      return
    }
    applyBootstrapData(res.data)
  }

  useEffect(() => {
    let cancelled = false
    apiRequest<Parameters<typeof applyBootstrapData>[0]>(
      '/api/admin/bootstrap',
    ).then((res) => {
      if (cancelled) return
      if (!res.ok) {
        if (res.status === 401) {
          onUnauthorized?.()
          return
        }
        setDbError(res.error || 'Could not connect to PostgreSQL.')
        setDbStatus('offline')
        return
      }
      applyBootstrapData(res.data)
    })
    return () => {
      cancelled = true
    }
  }, [onUnauthorized])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state])

  function logActivity(
    prev: AdminState,
    action: string,
    target: string,
  ): ActivityEntry[] {
    return [
      {
        id: `act-${Date.now()}`,
        action,
        target,
        timestamp: nowLabel(),
      },
      ...prev.activity,
    ].slice(0, 12)
  }

  async function createProject(
    project: Omit<AdminProject, 'id' | 'updatedAt'>,
  ): Promise<AdminProject> {
    const res = await apiRequest<{ id: string }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(project),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    const newProject: AdminProject = {
      ...project,
      id: res.data?.id || project.slug || `project-${Date.now()}`,
      updatedAt: todayStamp(),
    }
    setState((prev) => {
      const nextProjects = [newProject, ...prev.projects].sort(
        (a, b) => a.displayOrder - b.displayOrder,
      )
      return {
        ...prev,
        projects: nextProjects,
        collections: {
          ...prev.collections,
          projects: nextProjects.map(toProjectCmsItem),
        },
        activity: logActivity(
          prev,
          newProject.status === 'Published' ? 'Published project' : 'Saved project draft',
          newProject.title,
        ),
      }
    })
    return newProject
  }

  async function updateProject(
    id: string,
    updates: Partial<Omit<AdminProject, 'id'>>,
  ): Promise<void> {
    const res = await apiRequest(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      let targetTitle = id
      let actionLabel = 'Updated project'
      const nextProjects = prev.projects
        .map((entry) => {
          if (entry.id !== id) return entry
          targetTitle = updates.title ?? entry.title
          if (updates.status && updates.status !== entry.status) {
            actionLabel =
              updates.status === 'Published'
                ? 'Published project'
                : updates.status === 'Draft'
                  ? 'Unpublished project'
                  : 'Archived project'
          }
          return { ...entry, ...updates, updatedAt: todayStamp() }
        })
        .sort((a, b) => a.displayOrder - b.displayOrder)

      return {
        ...prev,
        projects: nextProjects,
        collections: {
          ...prev.collections,
          projects: nextProjects.map(toProjectCmsItem),
        },
        activity: logActivity(prev, actionLabel, targetTitle),
      }
    })
  }

  async function deleteProject(id: string): Promise<void> {
    const res = await apiRequest(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      const removed = prev.projects.find((entry) => entry.id === id)
      const nextProjects = prev.projects.filter((entry) => entry.id !== id)
      return {
        ...prev,
        projects: nextProjects,
        collections: {
          ...prev.collections,
          projects: nextProjects.map(toProjectCmsItem),
        },
        activity: logActivity(prev, 'Deleted project', removed?.title ?? id),
      }
    })
  }

  async function createExperience(
    exp: Omit<AdminExperience, 'id' | 'updatedAt'>,
  ): Promise<AdminExperience> {
    const res = await apiRequest<{ id: string }>('/api/experiences', {
      method: 'POST',
      body: JSON.stringify(exp),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    const newExp: AdminExperience = {
      ...exp,
      id: res.data?.id || `exp-${Date.now()}`,
      updatedAt: todayStamp(),
    }
    setState((prev) => {
      const nextExps = [newExp, ...prev.experiences].sort(
        (a, b) => a.displayOrder - b.displayOrder,
      )
      return {
        ...prev,
        experiences: nextExps,
        collections: {
          ...prev.collections,
          experience: nextExps.map(toExperienceCmsItem),
        },
        activity: logActivity(
          prev,
          newExp.status === 'Published' ? 'Published experience' : 'Saved experience draft',
          `${newExp.position} — ${newExp.organization}`,
        ),
      }
    })
    return newExp
  }

  async function updateExperience(
    id: string,
    updates: Partial<Omit<AdminExperience, 'id'>>,
  ): Promise<void> {
    const res = await apiRequest(`/api/experiences/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      let targetLabel = id
      const nextExps = prev.experiences
        .map((entry) => {
          if (entry.id !== id) return entry
          targetLabel = `${updates.position ?? entry.position} — ${updates.organization ?? entry.organization}`
          return { ...entry, ...updates, updatedAt: todayStamp() }
        })
        .sort((a, b) => a.displayOrder - b.displayOrder)
      return {
        ...prev,
        experiences: nextExps,
        collections: {
          ...prev.collections,
          experience: nextExps.map(toExperienceCmsItem),
        },
        activity: logActivity(prev, 'Updated experience', targetLabel),
      }
    })
  }

  async function deleteExperience(id: string): Promise<void> {
    const res = await apiRequest(`/api/experiences/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      const removed = prev.experiences.find((entry) => entry.id === id)
      const nextExps = prev.experiences.filter((entry) => entry.id !== id)
      return {
        ...prev,
        experiences: nextExps,
        collections: {
          ...prev.collections,
          experience: nextExps.map(toExperienceCmsItem),
        },
        activity: logActivity(
          prev,
          'Deleted experience',
          removed ? `${removed.position} — ${removed.organization}` : id,
        ),
      }
    })
  }

  async function createEducation(
    edu: Omit<AdminEducation, 'id' | 'updatedAt'>,
  ): Promise<AdminEducation> {
    const res = await apiRequest<{ id: string }>('/api/education', {
      method: 'POST',
      body: JSON.stringify(edu),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    const newEdu: AdminEducation = {
      ...edu,
      id: res.data?.id || `edu-${Date.now()}`,
      updatedAt: todayStamp(),
    }
    setState((prev) => {
      const nextList = [newEdu, ...prev.education].sort(
        (a, b) => a.displayOrder - b.displayOrder,
      )
      return {
        ...prev,
        education: nextList,
        collections: {
          ...prev.collections,
          education: nextList.map(toEducationCmsItem),
        },
        activity: logActivity(
          prev,
          newEdu.status === 'Published' ? 'Published education' : 'Saved education draft',
          `${newEdu.institution} — ${newEdu.degree}`,
        ),
      }
    })
    return newEdu
  }

  async function updateEducation(
    id: string,
    updates: Partial<Omit<AdminEducation, 'id'>>,
  ): Promise<void> {
    const res = await apiRequest(`/api/education/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      let targetLabel = id
      const nextList = prev.education
        .map((entry) => {
          if (entry.id !== id) return entry
          targetLabel = `${updates.institution ?? entry.institution} — ${updates.degree ?? entry.degree}`
          return { ...entry, ...updates, updatedAt: todayStamp() }
        })
        .sort((a, b) => a.displayOrder - b.displayOrder)
      return {
        ...prev,
        education: nextList,
        collections: {
          ...prev.collections,
          education: nextList.map(toEducationCmsItem),
        },
        activity: logActivity(prev, 'Updated education', targetLabel),
      }
    })
  }

  async function deleteEducation(id: string): Promise<void> {
    const res = await apiRequest(`/api/education/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      const removed = prev.education.find((entry) => entry.id === id)
      const nextList = prev.education.filter((entry) => entry.id !== id)
      return {
        ...prev,
        education: nextList,
        collections: {
          ...prev.collections,
          education: nextList.map(toEducationCmsItem),
        },
        activity: logActivity(
          prev,
          'Deleted education',
          removed ? removed.institution : id,
        ),
      }
    })
  }

  async function createSkill(
    skill: Omit<AdminSkill, 'id' | 'updatedAt'>,
  ): Promise<AdminSkill> {
    const res = await apiRequest<{ id: string }>('/api/skills', {
      method: 'POST',
      body: JSON.stringify(skill),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    const newSkill: AdminSkill = {
      ...skill,
      id: res.data?.id || `skill-${Date.now()}`,
      updatedAt: todayStamp(),
    }
    setState((prev) => {
      const nextList = [newSkill, ...prev.skills].sort(
        (a, b) => a.displayOrder - b.displayOrder,
      )
      return {
        ...prev,
        skills: nextList,
        collections: {
          ...prev.collections,
          skills: nextList.map(toSkillCmsItem),
        },
        activity: logActivity(prev, 'Added skill', newSkill.name),
      }
    })
    return newSkill
  }

  async function updateSkill(
    id: string,
    updates: Partial<Omit<AdminSkill, 'id'>>,
  ): Promise<void> {
    const res = await apiRequest(`/api/skills/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      let targetName = id
      const nextList = prev.skills
        .map((entry) => {
          if (entry.id !== id) return entry
          targetName = updates.name ?? entry.name
          return { ...entry, ...updates, updatedAt: todayStamp() }
        })
        .sort((a, b) => a.displayOrder - b.displayOrder)
      return {
        ...prev,
        skills: nextList,
        collections: {
          ...prev.collections,
          skills: nextList.map(toSkillCmsItem),
        },
        activity: logActivity(prev, 'Updated skill', targetName),
      }
    })
  }

  async function deleteSkill(id: string): Promise<void> {
    const res = await apiRequest(`/api/skills/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      const removed = prev.skills.find((entry) => entry.id === id)
      const nextList = prev.skills.filter((entry) => entry.id !== id)
      return {
        ...prev,
        skills: nextList,
        collections: {
          ...prev.collections,
          skills: nextList.map(toSkillCmsItem),
        },
        activity: logActivity(prev, 'Deleted skill', removed?.name ?? id),
      }
    })
  }

  async function createLab(
    lab: Omit<AdminLab, 'id' | 'updatedAt'>,
  ): Promise<AdminLab> {
    const res = await apiRequest<{ id: string }>('/api/labs', {
      method: 'POST',
      body: JSON.stringify(lab),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    const newLab: AdminLab = {
      ...lab,
      id: res.data?.id || lab.slug || `lab-${Date.now()}`,
      updatedAt: todayStamp(),
    }
    setState((prev) => {
      const nextList = [newLab, ...prev.labs]
      return {
        ...prev,
        labs: nextList,
        collections: {
          ...prev.collections,
          labs: nextList.map(toLabCmsItem),
        },
        activity: logActivity(
          prev,
          newLab.status === 'Published' ? 'Published lab' : 'Saved lab draft',
          newLab.title,
        ),
      }
    })
    return newLab
  }

  async function updateLab(
    id: string,
    updates: Partial<Omit<AdminLab, 'id'>>,
  ): Promise<void> {
    const res = await apiRequest(`/api/labs/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      let targetTitle = id
      const nextList = prev.labs.map((entry) => {
        if (entry.id !== id) return entry
        targetTitle = updates.title ?? entry.title
        return { ...entry, ...updates, updatedAt: todayStamp() }
      })
      return {
        ...prev,
        labs: nextList,
        collections: {
          ...prev.collections,
          labs: nextList.map(toLabCmsItem),
        },
        activity: logActivity(prev, 'Updated lab', targetTitle),
      }
    })
  }

  async function deleteLab(id: string): Promise<void> {
    const res = await apiRequest(`/api/labs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      const removed = prev.labs.find((entry) => entry.id === id)
      const nextList = prev.labs.filter((entry) => entry.id !== id)
      return {
        ...prev,
        labs: nextList,
        collections: {
          ...prev.collections,
          labs: nextList.map(toLabCmsItem),
        },
        activity: logActivity(prev, 'Deleted lab', removed?.title ?? id),
      }
    })
  }

  async function createArticle(
    article: Omit<AdminArticle, 'id' | 'updatedAt'>,
  ): Promise<AdminArticle> {
    const res = await apiRequest<{ id: string }>('/api/articles', {
      method: 'POST',
      body: JSON.stringify(article),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    const newArticle: AdminArticle = {
      ...article,
      id: res.data?.id || article.slug || `article-${Date.now()}`,
      updatedAt: todayStamp(),
    }
    setState((prev) => {
      const nextList = [newArticle, ...prev.articles]
      return {
        ...prev,
        articles: nextList,
        collections: {
          ...prev.collections,
          blog: nextList.map(toArticleCmsItem),
        },
        activity: logActivity(
          prev,
          newArticle.status === 'Published'
            ? 'Published article'
            : 'Saved article draft',
          newArticle.title,
        ),
      }
    })
    return newArticle
  }

  async function updateArticle(
    id: string,
    updates: Partial<Omit<AdminArticle, 'id'>>,
  ): Promise<void> {
    const res = await apiRequest(`/api/articles/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      let targetTitle = id
      const nextList = prev.articles.map((entry) => {
        if (entry.id !== id) return entry
        targetTitle = updates.title ?? entry.title
        return { ...entry, ...updates, updatedAt: todayStamp() }
      })
      return {
        ...prev,
        articles: nextList,
        collections: {
          ...prev.collections,
          blog: nextList.map(toArticleCmsItem),
        },
        activity: logActivity(prev, 'Updated article', targetTitle),
      }
    })
  }

  async function deleteArticle(id: string): Promise<void> {
    const res = await apiRequest(`/api/articles/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      const removed = prev.articles.find((entry) => entry.id === id)
      const nextList = prev.articles.filter((entry) => entry.id !== id)
      return {
        ...prev,
        articles: nextList,
        collections: {
          ...prev.collections,
          blog: nextList.map(toArticleCmsItem),
        },
        activity: logActivity(prev, 'Deleted article', removed?.title ?? id),
      }
    })
  }

  async function createMediaAsset(
    asset: Omit<AdminMediaAsset, 'id' | 'uploadedAt'>,
    file: File,
  ): Promise<AdminMediaAsset> {
    const upload = await uploadMediaFile(file, asset.folder)

    const createResult = await apiRequest<{
      id: string
      uploadedAt: string
      url: string
    }>('/api/media', {
      method: 'POST',
      body: JSON.stringify({
        fileName: file.name,
        storageKey: upload.storageKey,
        mimeType: upload.mimeType,
        sizeBytes: file.size,
        folder: asset.folder,
      }),
    })
    if (!createResult.ok) throw new Error(createResult.error)

    const newAsset: AdminMediaAsset = {
      ...asset,
      fileName: file.name,
      url: createResult.data.url,
      fileType: asset.fileType || detectMediaFileType(file),
      sizeBytes: file.size,
      id: createResult.data.id,
      uploadedAt: createResult.data.uploadedAt,
    }
    setState((prev) => {
      const nextList = [newAsset, ...prev.media]
      return {
        ...prev,
        media: nextList,
        collections: {
          ...prev.collections,
          media: nextList.map(toMediaCmsItem),
        },
        activity: logActivity(prev, 'Uploaded media', newAsset.fileName),
      }
    })
    return newAsset
  }

  async function replaceMediaAsset(
    id: string,
    file: File,
    dimensions: string,
  ) {
    const existing = state.media.find((asset) => asset.id === id)
    if (!existing) throw new Error('Media asset no longer exists.')

    const upload = await uploadMediaFile(file, existing.folder)
    const mimeType = upload.mimeType
    const response = await apiRequest<{ ok: boolean; url?: string }>(
      `/api/media/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          fileName: file.name,
          storageKey: upload.storageKey,
          mimeType,
          sizeBytes: file.size,
          folder: existing.folder,
        }),
      },
    )
    if (!response.ok) throw new Error(response.error)

    const updatedAsset = {
      ...existing,
      fileName: file.name,
      url: response.data.url ?? existing.url,
      fileType: detectMediaFileType(file),
      sizeBytes: file.size,
      dimensions,
    } satisfies AdminMediaAsset

    setState((prev) => {
      const nextList = prev.media.map((asset) =>
        asset.id === id ? updatedAsset : asset,
      )
      return {
        ...prev,
        media: nextList,
        collections: {
          ...prev.collections,
          media: nextList.map(toMediaCmsItem),
        },
        activity: logActivity(prev, 'Replaced media asset', file.name),
      }
    })
  }

  async function updateMediaAsset(
    id: string,
    updates: Partial<Omit<AdminMediaAsset, 'id'>>,
  ): Promise<void> {
    const res = await apiRequest(`/api/media/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      let targetName = id
      const nextList = prev.media.map((entry) => {
        if (entry.id !== id) return entry
        targetName = updates.fileName ?? entry.fileName
        return { ...entry, ...updates }
      })
      return {
        ...prev,
        media: nextList,
        collections: {
          ...prev.collections,
          media: nextList.map(toMediaCmsItem),
        },
        activity: logActivity(prev, 'Updated media asset', targetName),
      }
    })
  }

  async function deleteMediaAsset(id: string): Promise<void> {
    const res = await apiRequest(`/api/media/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      const removed = prev.media.find((entry) => entry.id === id)
      const nextList = prev.media.filter((entry) => entry.id !== id)
      return {
        ...prev,
        media: nextList,
        collections: {
          ...prev.collections,
          media: nextList.map(toMediaCmsItem),
        },
        activity: logActivity(
          prev,
          'Deleted media asset',
          removed?.fileName ?? id,
        ),
      }
    })
  }

  function createItem(
    collection: CollectionKey,
    item: Omit<CmsItem, 'id' | 'updatedAt'>,
  ) {
    setState((prev) => {
      const newItem: CmsItem = {
        ...item,
        id: `${collection}-${Date.now()}`,
        updatedAt: todayStamp(),
      }
      return {
        ...prev,
        collections: {
          ...prev.collections,
          [collection]: [newItem, ...prev.collections[collection]],
        },
        activity: logActivity(prev, `Created ${collection.slice(0, -1) || collection}`, newItem.title),
      }
    })
  }

  function updateItem(
    collection: CollectionKey,
    id: string,
    updates: Partial<Omit<CmsItem, 'id'>>,
  ) {
    setState((prev) => {
      let targetTitle = id
      const nextList = prev.collections[collection].map((entry) => {
        if (entry.id !== id) return entry
        targetTitle = updates.title ?? entry.title
        return { ...entry, ...updates, updatedAt: todayStamp() }
      })
      return {
        ...prev,
        collections: {
          ...prev.collections,
          [collection]: nextList,
        },
        activity: logActivity(prev, `Updated ${collection}`, targetTitle),
      }
    })
  }

  function deleteItem(collection: CollectionKey, id: string) {
    setState((prev) => {
      const removed = prev.collections[collection].find((entry) => entry.id === id)
      return {
        ...prev,
        collections: {
          ...prev.collections,
          [collection]: prev.collections[collection].filter((entry) => entry.id !== id),
        },
        activity: logActivity(prev, `Deleted from ${collection}`, removed?.title ?? id),
      }
    })
  }

  async function toggleMessageRead(id: string): Promise<void> {
    const target = state.messages.find((m) => m.id === id)
    if (!target) return
    const res = await apiRequest(`/api/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        read: !target.read,
        archived: target.archived,
        spam: target.spam,
      }),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((msg) =>
        msg.id === id ? { ...msg, read: !msg.read } : msg,
      ),
    }))
  }

  async function markMessageRead(id: string, read: boolean): Promise<void> {
    const target = state.messages.find((m) => m.id === id)
    if (!target) return
    const res = await apiRequest(`/api/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        read,
        archived: target.archived,
        spam: target.spam,
      }),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((msg) =>
        msg.id === id ? { ...msg, read } : msg,
      ),
    }))
  }

  async function toggleMessageArchive(id: string): Promise<void> {
    const target = state.messages.find((m) => m.id === id)
    if (!target) return
    const res = await apiRequest(`/api/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        read: target.read,
        archived: !target.archived,
        spam: false,
      }),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((msg) =>
        msg.id === id
          ? { ...msg, archived: !msg.archived, spam: false }
          : msg,
      ),
      activity: logActivity(
        prev,
        target.archived ? 'Restored message' : 'Archived message',
        target.subject ?? id,
      ),
    }))
  }

  async function toggleMessageSpam(id: string): Promise<void> {
    const target = state.messages.find((m) => m.id === id)
    if (!target) return
    const res = await apiRequest(`/api/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        read: target.read,
        archived: false,
        spam: !target.spam,
      }),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((msg) =>
        msg.id === id ? { ...msg, spam: !msg.spam, archived: false } : msg,
      ),
      activity: logActivity(
        prev,
        target.spam ? 'Marked not spam' : 'Marked as spam',
        target.subject ?? id,
      ),
    }))
  }

  async function deleteMessage(id: string): Promise<void> {
    const res = await apiRequest(`/api/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      const removed = prev.messages.find((msg) => msg.id === id)
      return {
        ...prev,
        messages: prev.messages.filter((msg) => msg.id !== id),
        activity: logActivity(prev, 'Deleted message', removed?.subject ?? id),
      }
    })
  }

  async function updateProfile(profile: AdminProfile) {
    const result = await apiRequest('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
      timeoutMs: 15000,
    })
    if (!result.ok) throw new Error(result.error)

    setState((prev) => ({
      ...prev,
      profile,
      activity: logActivity(prev, 'Updated profile', profile.fullName),
    }))
  }

  async function updateSettings(
    settings: Partial<SiteSettings>,
    activityLabel?: string,
  ): Promise<void> {
    const res = await apiRequest('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      const nextSettings = { ...prev.settings, ...settings }
      return {
        ...prev,
        settings: nextSettings,
        activity: logActivity(
          prev,
          'Updated website settings',
          activityLabel || nextSettings.siteTitle,
        ),
      }
    })
  }

  async function createCertificate(
    cert: Omit<AdminCertificate, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<AdminCertificate> {
    const res = await apiRequest<{
      id: string
      createdAt: string
      updatedAt: string
    }>('/api/certificates', {
      method: 'POST',
      body: JSON.stringify(cert),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    const today = new Date().toISOString().slice(0, 10)
    const created: AdminCertificate = {
      ...cert,
      id: res.data?.id || `cert-${Date.now()}`,
      createdAt: res.data?.createdAt || today,
      updatedAt: res.data?.updatedAt || today,
    }
    setState((prev) => ({
      ...prev,
      certificates: [created, ...prev.certificates],
      activity: logActivity(prev, 'Added certificate', created.title),
    }))
    return created
  }

  async function updateCertificate(
    id: string,
    updates: Partial<Omit<AdminCertificate, 'id'>>,
  ): Promise<void> {
    const res = await apiRequest(`/api/certificates/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    const today = new Date().toISOString().slice(0, 10)
    setState((prev) => {
      const target = prev.certificates.find((c) => c.id === id)
      return {
        ...prev,
        certificates: prev.certificates.map((c) =>
          c.id === id ? { ...c, ...updates, updatedAt: today } : c,
        ),
        activity: logActivity(
          prev,
          'Updated certificate',
          updates.title || target?.title || id,
        ),
      }
    })
  }

  async function deleteCertificate(id: string): Promise<void> {
    const res = await apiRequest(`/api/certificates/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      timeoutMs: 15000,
    })
    if (!res.ok) throw new Error(res.error)

    setState((prev) => {
      const target = prev.certificates.find((c) => c.id === id)
      return {
        ...prev,
        certificates: prev.certificates.filter((c) => c.id !== id),
        activity: logActivity(prev, 'Deleted certificate', target?.title || id),
      }
    })
  }

  function resetDemoData() {
    setState(createInitialState())
  }

  return (
    <AdminStoreContext.Provider
      value={{
        state,
        dbStatus,
        dbError,
        syncFromDatabase,
        createProject,
        updateProject,
        deleteProject,
        createExperience,
        updateExperience,
        deleteExperience,
        createEducation,
        updateEducation,
        deleteEducation,
        createSkill,
        updateSkill,
        deleteSkill,
        createLab,
        updateLab,
        deleteLab,
        createArticle,
        updateArticle,
        deleteArticle,
        createCertificate,
        updateCertificate,
        deleteCertificate,
        createMediaAsset,
        replaceMediaAsset,
        updateMediaAsset,
        deleteMediaAsset,
        createItem,
        updateItem,
        deleteItem,
        toggleMessageRead,
        markMessageRead,
        toggleMessageArchive,
        toggleMessageSpam,
        deleteMessage,
        updateProfile,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AdminStoreContext.Provider>
  )
}

export function useAdminStore() {
  const ctx = useContext(AdminStoreContext)
  if (!ctx) {
    throw new Error('useAdminStore must be used inside AdminStoreProvider')
  }
  return ctx
}
