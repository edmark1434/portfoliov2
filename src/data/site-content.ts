export type AboutHighlightItem = {
  label: string
  detail: string
}

export type JourneyStepItem = {
  year: string
  title: string
  detail: string
}

export type WorkingPrincipleItem = {
  index: string
  title: string
  detail: string
}

export type CareerDirectionItem = {
  index: string
  area: string
  detail: string
}

export type AboutPageContent = {
  lead: string
  aboutPhotoUrl: string
  highlights: AboutHighlightItem[]
  journey: JourneyStepItem[]
  principles: WorkingPrincipleItem[]
  careerDirections: CareerDirectionItem[]
}

export type TechLogoEntry = {
  id: string
  name: string
  imageUrl: string
  hoverColor: string
  visible: boolean
  displayOrder: number
}

export const DEFAULT_ABOUT_CONTENT: AboutPageContent = {
  lead: 'I’m Edmark—an aspiring software developer and IT generalist who enjoys building practical tools, troubleshooting systems, and working with teams to solve real technical problems.',
  aboutPhotoUrl: '/art/portrait-placeholder.svg',
  highlights: [
    {
      label: 'My background and interests',
      detail:
        'I’m an IT student and developer focused on software development, IT support, and the systems behind everyday tools.',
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
  ],
  journey: [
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
  ],
  principles: [
    {
      index: '01',
      title: 'Learning',
      detail:
        'Stay curious, read the docs, and turn unfamiliar bugs into lasting technical understanding.',
    },
    {
      index: '02',
      title: 'Responsibility',
      detail:
        'Take ownership of tasks, communicate blockers early, and follow through until issues are resolved.',
    },
    {
      index: '03',
      title: 'Consistency',
      detail:
        'Show up with steady habits—clean code, clear notes, and reliable execution every day.',
    },
    {
      index: '04',
      title: 'Problem Solving',
      detail:
        'Break complex issues down methodically, test assumptions, and prioritize practical solutions.',
    },
  ],
  careerDirections: [
    {
      index: '01',
      area: 'IT Support',
      detail:
        'Diagnosing hardware, software, and user issues with clarity and patience.',
    },
    {
      index: '02',
      area: 'Systems',
      detail:
        'Understanding operating systems, tooling, and how technical environments stay reliable.',
    },
    {
      index: '03',
      area: 'Backend',
      detail:
        'Designing dependable APIs, data models, and services that power real applications.',
    },
    {
      index: '04',
      area: 'Infrastructure',
      detail:
        'Working with networks, deployments, and foundational services at scale.',
    },
  ],
}

export const DEFAULT_TECH_LOGOS: TechLogoEntry[] = [
  { id: 'logo-react', name: 'React', imageUrl: '', hoverColor: '#61DAFB', visible: true, displayOrder: 1 },
  { id: 'logo-ts', name: 'TypeScript', imageUrl: '', hoverColor: '#3178C6', visible: true, displayOrder: 2 },
  { id: 'logo-supabase', name: 'Supabase', imageUrl: '', hoverColor: '#3ECF8E', visible: true, displayOrder: 3 },
  { id: 'logo-tailwind', name: 'Tailwind CSS', imageUrl: '', hoverColor: '#38BDF8', visible: true, displayOrder: 4 },
  { id: 'logo-node', name: 'Node.js', imageUrl: '', hoverColor: '#5FA04E', visible: true, displayOrder: 5 },
  { id: 'logo-postgres', name: 'PostgreSQL', imageUrl: '', hoverColor: '#336791', visible: true, displayOrder: 6 },
  { id: 'logo-docker', name: 'Docker', imageUrl: '', hoverColor: '#2496ED', visible: true, displayOrder: 7 },
  { id: 'logo-linux', name: 'Linux', imageUrl: '', hoverColor: '#E95420', visible: true, displayOrder: 8 },
  { id: 'logo-git', name: 'Git', imageUrl: '', hoverColor: '#F05032', visible: true, displayOrder: 9 },
]
