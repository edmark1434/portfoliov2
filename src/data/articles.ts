export const ARTICLE_CATEGORIES = [
  'Development',
  'Networking',
  'Systems',
  'Security',
] as const

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number]
export type ArticleFilter = 'All' | ArticleCategory

export type Article = {
  id: string
  slug: string
  title: string
  category: ArticleCategory
  excerpt: string
  coverImage: string
  coverAlt: string
  publishedAt: string
  readingTime: string
  tags: string[]
  seoTitle: string
  seoDescription: string
  content: string
}

export const articles: Article[] = [
  {
    id: 'how-i-configured-my-first-vlan-lab',
    slug: 'how-i-configured-my-first-vlan-lab',
    title: 'How I Configured My First VLAN Lab',
    category: 'Networking',
    excerpt:
      'Breaking a flat network into segmented VLANs, configuring 802.1Q trunking, and fixing the one switchport mistake that blocked inter-VLAN pings.',
    coverImage: '/art/project-three.svg',
    coverAlt: 'Abstract network topology illustration for VLAN lab article.',
    publishedAt: '2026-11-28',
    readingTime: '4 min read',
    tags: ['VLAN', 'Networking', 'Packet Tracer', 'Subnetting'],
    seoTitle: 'How I Configured My First VLAN Lab — Edmark',
    seoDescription:
      'Step-by-step notes on configuring VLANs, 802.1Q trunks, and router-on-a-stick routing in Packet Tracer.',
    content: `## Why Segment a Network?

When every device sits on one flat broadcast domain, traffic isolation and IP planning quickly get messy. In my first VLAN lab, I split a small simulated office into three subnets: Admin (VLAN 10), Staff (VLAN 20), and Servers (VLAN 30).

## Core Configuration Steps

- Planned the IPv4 subnet table and default gateways on paper first.
- Created VLAN 10, 20, and 30 on the Layer 2 switch and assigned access ports.
- Set the router uplink port to 802.1Q trunk mode.
- Configured matching router subinterfaces with dot1Q encapsulation.

\`\`\`
interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
\`\`\`

## What Broke and How I Fixed It

Hosts in the same VLAN could ping each other, but inter-VLAN traffic failed. Running \`show interfaces trunk\` revealed the uplink port was still in access mode. Switching it to trunk mode immediately restored routing.

## Key Takeaway

Always verify Layer 2 trunk status before assuming a Layer 3 routing table is wrong.`,
  },
  {
    id: 'my-first-linux-server-lab',
    slug: 'my-first-linux-server-lab',
    title: 'My First Linux Server Lab',
    category: 'Systems',
    excerpt:
      'Setting up an Ubuntu Server VM, managing users and group permissions, and learning to read systemd logs instead of guessing.',
    coverImage: '/art/project-two.svg',
    coverAlt: 'Abstract geometric illustration for Linux server lab article.',
    publishedAt: '2026-11-26',
    readingTime: '4 min read',
    tags: ['Linux', 'VirtualBox', 'Permissions', 'systemd'],
    seoTitle: 'My First Linux Server Lab — Edmark',
    seoDescription:
      'Hands-on notes from setting up an Ubuntu Server VM, configuring group permissions, and inspecting systemd services.',
    content: `## Starting with Clean Snapshots

Before changing users, SSH configs, or firewall rules, taking a clean VM snapshot gives you confidence to experiment and roll back quickly.

## Managing Users and Shared Directories

Instead of giving broad root access, I practiced creating a dedicated group and applying the setgid bit so new files inherit group ownership automatically.

\`\`\`
sudo groupadd ops
sudo mkdir -p /srv/ops-notes
sudo chown root:ops /srv/ops-notes
sudo chmod 2770 /srv/ops-notes
\`\`\`

## Checking Services with journalctl

When a service refuses to start, \`systemctl status <service>\` and \`journalctl -xeu <service>\` tell you the exact line or permission error instead of forcing guesswork.`,
  },
  {
    id: 'troubleshooting-a-windows-networking-issue',
    slug: 'troubleshooting-a-windows-networking-issue',
    title: 'Troubleshooting a Windows Networking Issue',
    category: 'Systems',
    excerpt:
      'A calm, bottom-up checklist for isolating "no internet" tickets on Windows workstations—from cable links to DHCP and DNS.',
    coverImage: '/art/project-three.svg',
    coverAlt: 'Abstract diagram illustration for Windows networking troubleshooting.',
    publishedAt: '2026-11-22',
    readingTime: '3 min read',
    tags: ['Windows', 'IT Support', 'DNS', 'Troubleshooting'],
    seoTitle: 'Troubleshooting a Windows Networking Issue — Edmark',
    seoDescription:
      'A practical step-by-step Windows network troubleshooting flow learned during IT support work.',
    content: `## Start at the Bottom Layer

Most "the internet is down" tickets look identical to the user, so I follow a repeatable order:

- Confirm link lights, cable seating, or Wi-Fi association.
- Run \`ipconfig /all\` to check for a valid IPv4 address (not an APIPA \`169.254.x.x\` address).
- Ping the default gateway, then an external IP, then a domain name.

\`\`\`
ipconfig /all
ping 192.168.1.1
nslookup example.com
\`\`\`

## Separating Routing from DNS

If pinging an external IP works but websites fail to load, the issue is almost always DNS—flushing the DNS cache or correcting the DNS server setting fixes it cleanly.`,
  },
  {
    id: 'building-an-api-with-nodejs',
    slug: 'building-an-api-with-nodejs',
    title: 'Building an API with Node.js',
    category: 'Development',
    excerpt:
      'Structuring Express routes, PostgreSQL migrations, and centralized error handling so backend services stay readable as they grow.',
    coverImage: '/art/project-one.svg',
    coverAlt: 'Abstract editorial illustration for Node.js API development.',
    publishedAt: '2026-11-18',
    readingTime: '5 min read',
    tags: ['Node.js', 'Express', 'PostgreSQL', 'Backend'],
    seoTitle: 'Building an API with Node.js — Edmark',
    seoDescription:
      'Lessons on structuring Node.js and Express APIs with PostgreSQL migrations and predictable error handling.',
    content: `## Keep Routes Thin

One of the fastest ways a Node.js backend becomes hard to maintain is putting SQL queries, validation, and HTTP response formatting inside the same route handler.

## Predictable Error Responses

Adding a single Express error middleware ensures validation errors, auth failures, and database constraint errors all return consistent JSON payloads and status codes.

\`\`\`
app.use((err, _req, res, _next) => {
  const status = err.statusCode || 500
  res.status(status).json({ error: err.message || 'Internal server error' })
})
\`\`\`

## Versioned Database Migrations

Using migration scripts instead of manual table edits keeps local development and deployment schemas synchronized across teammates.`,
  },
  {
    id: 'what-i-learned-during-my-it-support-internship',
    slug: 'what-i-learned-during-my-it-support-internship',
    title: 'What I Learned During My IT Support Internship',
    category: 'Systems',
    excerpt:
      'Real lessons from supporting workstations, Office 365, printers, CCTV, and cloud migration tasks at MSY Corporation.',
    coverImage: '/art/project-two.svg',
    coverAlt: 'Abstract geometric illustration for IT support internship lessons.',
    publishedAt: '2026-11-12',
    readingTime: '4 min read',
    tags: ['IT Support', 'Internship', 'Office 365', 'Hardware'],
    seoTitle: 'What I Learned During My IT Support Internship — Edmark',
    seoDescription:
      'Practical technical and communication takeaways from my 2023 IT Support Internship at MSY Corporation.',
    content: `## Technical Fixes Are Only Half the Job

During my internship at MSY Corporation, I worked on employee computers, Windows software, network connectivity, printers, CCTV hardware, Office 365, and cloud migration assistance.

## Three Habits That Stuck

- **Ask clarifying questions first:** Understanding what changed right before an issue started often reveals the root cause immediately.
- **Verify after every change:** Test the printer, mailbox, or network connection with the employee before closing the task.
- **Write down recurring fixes:** Clear notes turn a 40-minute investigation into a 5-minute fix the next time it happens.`,
  },
  {
    id: 'how-i-built-a-feature-for-ensemble',
    slug: 'how-i-built-a-feature-for-ensemble',
    title: 'How I Built a Feature for Ensemble',
    category: 'Development',
    excerpt:
      'Designing idempotent webhook handling and real-time backend workflows while balancing project management on our capstone platform.',
    coverImage: '/art/project-one.svg',
    coverAlt: 'Abstract editorial illustration for Ensemble capstone feature build.',
    publishedAt: '2026-11-05',
    readingTime: '5 min read',
    tags: ['Ensemble', 'Backend', 'WebSockets', 'Webhooks'],
    seoTitle: 'How I Built a Feature for Ensemble — Edmark',
    seoDescription:
      'Behind the scenes of building backend integrations and real-time collaboration features for Ensemble.',
    content: `## Designing for Real-World Retries

When integrating KYC verification and payment providers into Ensemble, the most important backend lesson was assuming webhooks can arrive late, out of order, or more than once.

## Making State Transitions Safe

- Verified every webhook signature before parsing payloads.
- Stored provider event IDs so duplicate deliveries were safely ignored.
- Logged every status transition so admin reviewers could trace issues quickly.

## Balancing Code and Coordination

Writing down clear API contracts before implementation let frontend and backend teammates move in parallel without blocking each other.`,
  },
]

export function getArticleBySlug(slug: string | undefined): Article | undefined {
  if (!slug) return undefined
  return articles.find((article) => article.slug === slug)
}
