export type ProjectFilter =
  | 'All'
  | 'Web'
  | 'Backend'
  | 'Systems'
  | 'Networking'
  | 'Security'

export type ArchitectureLayer = {
  label: string
  nodes: string[]
}

export type ProjectFeature = {
  title: string
  description: string
  image: string
  imageAlt: string
}

export type ProjectChallenge = {
  challenge: string
  solution: string
}

export type Project = {
  id: string
  number: string
  title: string
  subtitle: string
  filter: Exclude<ProjectFilter, 'All'>
  category: string
  summary: string
  techStack: string[]
  image: string
  imageAlt: string
  featured?: boolean
  githubUrl?: string
  demoUrl?: string
  videoUrl?: string
  overview: {
    what: string
    why: string
    who: string
  }
  problem: string
  solution: string
  role: {
    title: string
    contributions: string[]
  }
  stackGroups: {
    group: string
    items: string[]
  }[]
  architecture?: {
    summary: string
    layers: ArchitectureLayer[]
  }
  features?: ProjectFeature[]
  challenges?: ProjectChallenge[]
  lessons: string[]
}

export const projects: Project[] = [
  {
    id: 'ensemble',
    number: '01',
    title: 'Ensemble',
    subtitle: 'Collaborative video editing and creator platform',
    filter: 'Web',
    category: 'Web Applications · Capstone',
    summary:
      'Collaborative video editing and creator platform featuring backend workflows, external integrations, and real-time team communication.',
    techStack: ['Node.js', 'React', 'PostgreSQL', 'WebSockets', 'RAG'],
    image: '/art/project-one.svg',
    imageAlt: 'Ensemble platform overview illustration.',
    featured: true,
    githubUrl: 'https://github.com/your-username/ensemble',
    demoUrl: 'https://your-demo-link.example.com',
    videoUrl: 'https://your-video-presentation.example.com',
    overview: {
      what: 'Ensemble is a collaborative platform built to connect creators and video editors around shared workspaces, communication, verification, and payments.',
      why: 'Independent creators often juggle scattered chat apps, file links, manual invoicing, and unverified collaborators. Ensemble consolidates those workflows into one structured system.',
      who: 'Content creators, freelance video editors, and small production teams who need a dependable workspace from onboarding to final delivery.',
    },
    problem:
      'Managing video production across freelance editors and creators breaks down quickly when communication, identity verification, milestone payments, and support live in disconnected tools.',
    solution:
      'Ensemble unifies role-based workspaces, real-time messaging, automated KYC verification, milestone payment processing, an AI-assisted RAG support chatbot, and administrative moderation in a single backend-driven platform.',
    role: {
      title: 'Project Manager · Backend Developer',
      contributions: [
        'Authentication',
        'Chat system',
        'RAG chatbot',
        'KYC integration',
        'Payment integration',
        'Admin features',
      ],
    },
    stackGroups: [
      { group: 'Frontend', items: ['React', 'TypeScript', 'Tailwind CSS'] },
      { group: 'Backend', items: ['Node.js', 'Express', 'WebSockets'] },
      { group: 'Database', items: ['PostgreSQL', 'Redis'] },
      { group: 'Services', items: ['KYC Provider API', 'Payment Gateway', 'RAG / Embeddings'] },
      { group: 'Infrastructure', items: ['Docker', 'Linux', 'CI/CD Deployment'] },
    ],
    architecture: {
      summary:
        'Modular service-oriented backend separating real-time messaging, retrieval-augmented Q&A, identity verification webhooks, and transactional payment workflows.',
      layers: [
        {
          label: 'Client Layer',
          nodes: ['Creator & Editor Web App', 'Admin Dashboard', 'Real-Time Chat UI'],
        },
        {
          label: 'Application & API Layer',
          nodes: ['Auth & RBAC', 'Chat Service', 'RAG Chatbot', 'KYC & Payments', 'Admin API'],
        },
        {
          label: 'Data & External Services',
          nodes: ['PostgreSQL', 'Redis Cache', 'Vector Store', 'KYC & Payment Webhooks'],
        },
      ],
    },
    features: [
      {
        title: 'Real-Time Chat & Project Collaboration',
        description:
          'Persistent WebSocket messaging tied to project rooms so creators and editors keep feedback, milestones, and updates in context.',
        image: '/art/project-one.svg',
        imageAlt: 'Screenshot placeholder for real-time chat and project collaboration.',
      },
      {
        title: 'RAG Support Chatbot',
        description:
          'Retrieval-augmented assistant grounded in platform documentation and workflow guides to answer creator and editor questions accurately.',
        image: '/art/project-two.svg',
        imageAlt: 'Screenshot placeholder for RAG chatbot interface.',
      },
      {
        title: 'KYC, Payments & Admin Controls',
        description:
          'Verified onboarding, webhook-driven payment status tracking, and administrative tools for reviewing accounts and resolving disputes.',
        image: '/art/project-three.svg',
        imageAlt: 'Screenshot placeholder for KYC verification and admin dashboard.',
      },
    ],
    challenges: [
      {
        challenge: 'Keeping webhook-driven KYC and payment states consistent during retries and network failures.',
        solution:
          'Implemented idempotent webhook handlers, signature verification, and clear database state transitions so duplicate events could not corrupt user or transaction status.',
      },
      {
        challenge: 'Coordinating backend API delivery with frontend milestones while managing capstone timelines.',
        solution:
          'Defined API contracts early, broke features into vertical slices, and tracked blockers weekly so frontend and backend work progressed in parallel.',
      },
    ],
    lessons: [
      'Clear API contracts and database schemas save significant rework when multiple developers integrate features concurrently.',
      'Third-party integrations (KYC, payments, LLMs) require defensive error handling, logging, and fallback states from day one.',
      'Project management is mostly about clear scope, honest status updates, and unblocking teammates early.',
    ],
  },
  {
    id: 'backend-api-services',
    number: '02',
    title: 'Backend & API Services',
    subtitle: 'REST API design, relational schemas, and authentication workflows',
    filter: 'Backend',
    category: 'Backend & APIs',
    summary:
      'Modular REST API architecture with relational database design, token-based authentication, and service integrations.',
    techStack: ['Node.js', 'Express', 'PostgreSQL', 'JWT'],
    image: '/art/project-two.svg',
    imageAlt: 'Abstract geometric illustration representing backend API services.',
    featured: true,
    githubUrl: 'https://github.com/your-username/backend-api',
    overview: {
      what: 'A structured backend service template and API suite built to handle user authentication, role-based access, and relational data workflows.',
      why: 'To practice production-grade backend patterns—clean routing, input validation, migrations, and predictable error handling.',
      who: 'Frontend applications and internal tools needing a reliable, well-documented HTTP API.',
    },
    problem:
      'Ad-hoc backend scripts often mix business logic, SQL queries, and HTTP handling together, making APIs brittle and difficult to debug or extend.',
    solution:
      'Separated routes, controllers, service logic, and database access with versioned PostgreSQL migrations, JWT auth middleware, and standardized error responses.',
    role: {
      title: 'Backend Developer',
      contributions: [
        'REST endpoint design and validation',
        'PostgreSQL schema and migration scripts',
        'JWT authentication and role middleware',
        'Integration testing and API documentation',
      ],
    },
    stackGroups: [
      { group: 'Backend', items: ['Node.js', 'Express', 'TypeScript'] },
      { group: 'Database', items: ['PostgreSQL', 'node-pg-migrate'] },
      { group: 'Tooling', items: ['Docker', 'Git', 'REST Client'] },
    ],
    architecture: {
      summary:
        'Layered HTTP API separating request validation, domain services, and parameterized PostgreSQL queries.',
      layers: [
        { label: 'Transport', nodes: ['Express Router', 'Auth & Validation Middleware'] },
        { label: 'Domain', nodes: ['Service Layer', 'Error Normalization'] },
        { label: 'Persistence', nodes: ['PostgreSQL Pool', 'Versioned Migrations'] },
      ],
    },
    challenges: [
      {
        challenge: 'Preventing inconsistent error payloads across different endpoints and database failures.',
        solution:
          'Added a centralized error-handling middleware that maps validation, auth, and database constraint errors into a consistent JSON structure.',
      },
    ],
    lessons: [
      'Designing normalized tables and constraints early prevents entire classes of application bugs.',
      'Consistent logging and status codes make debugging API integrations dramatically faster.',
    ],
  },
  {
    id: 'it-support-systems',
    number: '03',
    title: 'IT Support & Workstation Lab',
    subtitle: 'Hardware diagnostics, Windows administration, and troubleshooting workflows',
    filter: 'Systems',
    category: 'IT & Infrastructure Labs',
    summary:
      'Hands-on hardware diagnostics, Windows administration, network troubleshooting, and structured support documentation.',
    techStack: ['Windows', 'Hardware', 'Networking', 'Documentation'],
    image: '/art/project-three.svg',
    imageAlt: 'Abstract systems diagram illustration for IT support and workstation labs.',
    featured: true,
    githubUrl: 'https://github.com/your-username/it-support-notes',
    overview: {
      what: 'A documented collection of workstation setup procedures, hardware/OS troubleshooting playbooks, and support lab exercises.',
      why: 'To build repeatable, calm troubleshooting habits and clear end-user communication for IT support roles.',
      who: 'End users, campus/office environments, and junior support technicians.',
    },
    problem:
      'Without a structured diagnostic checklist, troubleshooting hardware, Windows, and connectivity issues wastes time and leads to inconsistent fixes.',
    solution:
      'Created step-by-step triage checklists covering physical checks, OS diagnostics, user permissions, and network verification—paired with plain-language fix notes.',
    role: {
      title: 'IT Support Technician / Lab Practitioner',
      contributions: [
        'Workstation setup and OS configuration',
        'Hardware and peripheral fault isolation',
        'User account and permission troubleshooting',
        'Clear incident and resolution documentation',
      ],
    },
    stackGroups: [
      { group: 'Operating Systems', items: ['Windows', 'Linux Basics'] },
      { group: 'Support', items: ['Hardware Diagnostics', 'User Management', 'Ticketing Notes'] },
      { group: 'Networking', items: ['DNS / DHCP Checks', 'Ping / Tracert', 'Local Connectivity'] },
    ],
    challenges: [
      {
        challenge: 'Isolating intermittent connectivity and workstation slowdowns with vague symptom reports.',
        solution:
          'Used a bottom-up troubleshooting flow (physical → network → OS → application) and verified each layer before making configuration changes.',
      },
    ],
    lessons: [
      'Good IT support combines methodical technical checks with clear, empathetic communication.',
      'Documenting root causes turns one-off fixes into reusable team knowledge.',
    ],
  },
  {
    id: 'networking-labs',
    number: '04',
    title: 'Enterprise Networking Labs',
    subtitle: 'Subnetting, VLAN segmentation, and multi-router topologies',
    filter: 'Networking',
    category: 'Networking',
    summary:
      'Simulated multi-subnet network topologies implementing IPv4 subnetting, VLAN segmentation, and inter-VLAN routing.',
    techStack: ['TCP/IP', 'Subnetting', 'VLAN', 'Routing', 'Packet Tracer'],
    image: '/art/project-three.svg',
    imageAlt: 'Abstract network topology illustration for networking labs.',
    githubUrl: 'https://github.com/your-username/networking-labs',
    overview: {
      what: 'Structured network lab topologies built in Packet Tracer to practice enterprise-style LAN and WAN configurations.',
      why: 'To translate networking theory (OSI/TCP-IP, CIDR, switching, routing) into hands-on configuration and verification skills.',
      who: 'Academic labs and personal infrastructure practice.',
    },
    problem:
      'Flat, unsegmented networks suffer from broadcast overhead, poor isolation, and difficult address management as departments grow.',
    solution:
      'Designed VLSM/CIDR addressing plans, segmented switch ports into department VLANs, configured trunk links, and verified inter-VLAN and inter-site routing.',
    role: {
      title: 'Network Lab Builder',
      contributions: [
        'IPv4 subnetting and addressing tables',
        'Switch VLAN and trunk configuration',
        'Static and dynamic routing setup',
        'End-to-end connectivity troubleshooting',
      ],
    },
    stackGroups: [
      { group: 'Core Concepts', items: ['TCP/IP', 'IPv4 Subnetting', 'CIDR / VLSM'] },
      { group: 'Switching & Routing', items: ['VLANs', '802.1Q Trunks', 'Inter-VLAN Routing'] },
      { group: 'Tools', items: ['Cisco Packet Tracer', 'CLI Verification'] },
    ],
    lessons: [
      'Writing down the full addressing table before touching device configs avoids almost all subnet mismatch bugs.',
      'Systematic verification commands (`show vlan`, `show ip route`, `ping`) pinpoint misconfigurations quickly.',
    ],
  },
  {
    id: 'security-monitoring-labs',
    number: '05',
    title: 'Security & Monitoring Labs',
    subtitle: 'Log analysis, virtual lab environments, and SIEM fundamentals',
    filter: 'Security',
    category: 'Security',
    summary:
      'Virtualized security lab environment focused on system monitoring, log analysis, and defensive fundamentals.',
    techStack: ['Linux', 'Log Analysis', 'SIEM Fundamentals', 'Virtualization'],
    image: '/art/project-two.svg',
    imageAlt: 'Abstract geometric illustration for security and monitoring labs.',
    githubUrl: 'https://github.com/your-username/security-labs',
    overview: {
      what: 'Isolated virtual machine labs used to practice reading system logs, spotting anomalous activity, and understanding basic SIEM workflows.',
      why: 'To build defensive awareness and understand how systems expose security-relevant events.',
      who: 'Personal security learning and systems administration practice.',
    },
    problem:
      'Without visibility into authentication attempts, service errors, and system events, security issues and misconfigurations go unnoticed.',
    solution:
      'Configured virtualized Linux hosts, practiced inspecting auth and service logs, and mapped common alert patterns in introductory SIEM exercises.',
    role: {
      title: 'Security Lab Learner',
      contributions: [
        'Isolated VM lab setup',
        'Linux auth and service log inspection',
        'Basic hardening and access review',
        'SIEM alert triage fundamentals',
      ],
    },
    stackGroups: [
      { group: 'Systems', items: ['Linux', 'Virtualization'] },
      { group: 'Monitoring', items: ['Log Analysis', 'SIEM Fundamentals', 'Event Triage'] },
    ],
    lessons: [
      'Understanding normal baseline logs is essential before trying to spot suspicious behavior.',
      'Strong fundamentals in Linux, networking, and permissions underpin almost all defensive security work.',
    ],
  },
  {
    id: 'personal-tools',
    number: '06',
    title: 'Personal Technical Tools',
    subtitle: 'Small utilities built to solve real workflow problems',
    filter: 'Web',
    category: 'Personal Experiments',
    summary:
      'Focused developer and IT utilities built to simplify repetitive tasks, document workflows, and test new ideas.',
    techStack: ['TypeScript', 'React', 'Python', 'FastAPI'],
    image: '/art/project-one.svg',
    imageAlt: 'Abstract editorial illustration for personal technical tools.',
    githubUrl: 'https://github.com/your-username/personal-tools',
    demoUrl: 'https://your-tools-demo.example.com',
    overview: {
      what: 'A collection of lightweight web utilities and scripts created to automate small, recurring technical tasks.',
      why: 'Building small focused tools is one of the fastest ways to test architectures and ship practical solutions.',
      who: 'Myself, classmates, and teammates needing quick helpers.',
    },
    problem:
      'Small repetitive checks and formatting tasks interrupt focus when they have to be done manually across projects.',
    solution:
      'Built clean, single-purpose utilities with straightforward UIs and CLI scripts that prioritize clarity and speed.',
    role: {
      title: 'Sole Developer',
      contributions: [
        'Problem scoping and architecture',
        'TypeScript / React UI implementation',
        'Python automation scripts',
      ],
    },
    stackGroups: [
      { group: 'Frontend', items: ['React', 'TypeScript'] },
      { group: 'Scripting', items: ['Python', 'FastAPI'] },
    ],
    lessons: [
      'Keeping scope tight makes it much easier to finish, polish, and actually use a tool.',
      'Simple architectures are easier to maintain and explain in technical interviews.',
    ],
  },
]

export function getProjectById(id: string | undefined): Project | undefined {
  if (!id) return undefined
  return projects.find((project) => project.id === id)
}
