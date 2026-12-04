export const CERTIFICATE_CATEGORIES = [
  'Development',
  'Networking',
  'IT Support',
  'Cloud',
  'Security',
  'Other',
] as const

export type CertificateCategory = (typeof CERTIFICATE_CATEGORIES)[number]
export type CertificateFilter = 'All' | CertificateCategory

export type CertificateRecord = {
  id: string
  title: string
  issuer: string
  category: CertificateCategory
  description: string
  credentialId: string
  verificationUrl: string
  issueDate: string
  expirationDate: string
  mediaAssetId: string
  previewUrl: string
  mediaFileName?: string
  mediaMimeType?: string
  isFeatured: boolean
  isPublished: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export function isValidVerificationUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim()
  if (!trimmed) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function getCredentialStatus(
  cert: Pick<CertificateRecord, 'verificationUrl' | 'credentialId'>,
): 'Verified' | 'Completed' {
  if (
    isValidVerificationUrl(cert.verificationUrl) ||
    cert.credentialId.trim().length > 0
  ) {
    return 'Verified'
  }
  return 'Completed'
}

export function formatCertificateDate(ymd: string): string {
  if (!ymd) return '—'
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim())
  if (!match) return ymd
  const year = Number(match[1])
  const monthIndex = Number(match[2]) - 1
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ]
  const monthName = months[monthIndex]
  return monthName ? `${monthName} ${year}` : String(year)
}

export function getCertificateYear(ymd: string): string {
  const match = /^(\d{4})/.exec(ymd.trim())
  return match ? match[1] : ymd || '—'
}

export const initialCertificates: CertificateRecord[] = [
  {
    id: 'cert-networking-fundamentals',
    title: 'Networking Fundamentals & VLAN Administration',
    issuer: 'Cisco Networking Academy',
    category: 'Networking',
    description:
      'Completed structured labs covering IPv4 subnetting, 802.1Q VLAN trunking, inter-VLAN routing, and switch diagnostics.',
    credentialId: 'CNA-NET-2026-0142',
    verificationUrl: 'https://www.credly.com/badges/example-networking-fundamentals',
    issueDate: '2026-03-15',
    expirationDate: '',
    mediaAssetId: '',
    previewUrl: '/art/certificate-default.svg',
    isFeatured: true,
    isPublished: true,
    sortOrder: 1,
    createdAt: '2026-03-15',
    updatedAt: '2026-03-15',
  },
  {
    id: 'cert-backend-node-postgres',
    title: 'Backend Web Development with Node.js & PostgreSQL',
    issuer: 'freeCodeCamp',
    category: 'Development',
    description:
      'Built relational schemas, REST APIs, authentication flows, and server-side validation through graded backend projects.',
    credentialId: 'FCC-BE-2025-8821',
    verificationUrl:
      'https://www.freecodecamp.org/certification/example/back-end-development-and-apis',
    issueDate: '2025-11-20',
    expirationDate: '',
    mediaAssetId: '',
    previewUrl: '/art/certificate-default.svg',
    isFeatured: true,
    isPublished: true,
    sortOrder: 2,
    createdAt: '2025-11-20',
    updatedAt: '2025-11-20',
  },
  {
    id: 'cert-it-support-training',
    title: 'IT Support & Workstation Troubleshooting Training',
    issuer: 'MSY Corporation Internship Program',
    category: 'IT Support',
    description:
      'Hands-on training in Windows diagnostics, Office 365 administration, printer and CCTV maintenance, and structured ticket resolution.',
    credentialId: '',
    verificationUrl: '',
    issueDate: '2023-08-10',
    expirationDate: '',
    mediaAssetId: '',
    previewUrl: '/art/certificate-default.svg',
    isFeatured: true,
    isPublished: true,
    sortOrder: 3,
    createdAt: '2023-08-10',
    updatedAt: '2023-08-10',
  },
  {
    id: 'cert-cloud-foundations-draft',
    title: 'Cloud Infrastructure & Security Foundations',
    issuer: 'AWS Educate',
    category: 'Cloud',
    description:
      'Draft credential record covering IAM basics, virtual networking, and cloud deployment concepts.',
    credentialId: '',
    verificationUrl: '',
    issueDate: '2026-06-01',
    expirationDate: '',
    mediaAssetId: '',
    previewUrl: '/art/certificate-default.svg',
    isFeatured: false,
    isPublished: false,
    sortOrder: 4,
    createdAt: '2026-06-01',
    updatedAt: '2026-06-01',
  },
]

export const learningAndTraining = [
  {
    index: '01',
    type: 'Course',
    title: 'Linux Command Line & Shell Administration',
    provider: 'Self-Directed Lab Track · 2025',
    detail:
      'Practiced file permissions, systemd service management, SSH hardening, and log inspection in Ubuntu Server VMs.',
  },
  {
    index: '02',
    type: 'Workshop',
    title: 'Relational Database Modeling & SQL Indexing',
    provider: 'University Technical Seminar · 2025',
    detail:
      'Focused on normalized schemas, foreign key integrity, migrations, and query planning in PostgreSQL.',
  },
  {
    index: '03',
    type: 'Seminar',
    title: 'Defensive Security & Log Triage Essentials',
    provider: 'Campus Cybersecurity Session · 2026',
    detail:
      'Covered authentication log inspection, common attack patterns, and introductory SIEM alerting workflows.',
  },
]

export const academicAchievements = [
  {
    index: '01',
    year: '2025–2026',
    title: 'Capstone Project Manager — Ensemble Platform',
    organization: 'Cebu Technological University',
    detail:
      'Led sprint planning, architecture alignment, and backend delivery across authentication, chat, RAG, and payments.',
  },
  {
    index: '02',
    year: '2023',
    title: 'IT Support Internship Completion',
    organization: 'MSY Corporation',
    detail:
      'Completed hands-on workplace immersion supporting workstations, networks, Office 365, and cloud migration tasks.',
  },
]
