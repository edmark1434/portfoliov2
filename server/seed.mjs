import crypto from 'node:crypto'
import pg from 'pg'
import { env } from './config/env.mjs'

const { Client } = pg

function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derivedKey = crypto.scryptSync(plainPassword, salt, 64).toString('hex')
  return `scrypt:${salt}:${derivedKey}`
}

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex')
}

// Deterministic UUIDs so the seeder is safely idempotent (ON CONFLICT DO NOTHING)
const IDS = {
  adminUser: '11111111-1111-4111-8111-111111111101',
  session: '11111111-1111-4111-8111-111111111102',
  auditLogin: '11111111-1111-4111-8111-111111111103',
  auditProject: '11111111-1111-4111-8111-111111111104',

  mediaPortrait: '22222222-2222-4222-8222-222222222201',
  mediaProjectCover: '22222222-2222-4222-8222-222222222202',
  mediaLabDiagram: '22222222-2222-4222-8222-222222222203',

  profile: '33333333-3333-4333-8333-333333333301',
  socialGithub: '33333333-3333-4333-8333-333333333302',
  socialLinkedin: '33333333-3333-4333-8333-333333333303',
  socialEmail: '33333333-3333-4333-8333-333333333304',

  projectEnsemble: '44444444-4444-4444-8444-444444444401',
  projectApi: '44444444-4444-4444-8444-444444444402',
  projectImage: '44444444-4444-4444-8444-444444444403',

  skillNode: '55555555-5555-4555-8555-555555555501',
  skillPostgres: '55555555-5555-4555-8555-555555555502',
  skillNetworking: '55555555-5555-4555-8555-555555555503',

  expInternship: '66666666-6666-4666-8666-666666666601',
  expFreelance: '66666666-6666-4666-8666-666666666602',

  educationCtu: '77777777-7777-4777-8777-777777777701',

  labVlan: '88888888-8888-4888-8888-888888888801',
  labStep1: '88888888-8888-4888-8888-888888888802',
  labStep2: '88888888-8888-4888-8888-888888888803',
  labImage1: '88888888-8888-4888-8888-888888888804',

  articleVlan: '99999999-9999-4999-8999-999999999901',
  tagVlan: '99999999-9999-4999-8999-999999999902',
  tagNetworking: '99999999-9999-4999-8999-999999999903',

  contactMessage1: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01',

  mediaCertDefault: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb00',
  certNetworking: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01',
  certBackend: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb02',
  certItSupport: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb03',
  certCloudDraft: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb04',
}

async function seed() {
  const databaseUrl = env.databaseUrl
  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is not set. Create the project root .env from .env.example and configure PostgreSQL.',
    )
  }

  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    await client.query('BEGIN')

    // 1. admin_users
    const seedPassword =
      process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(18).toString('base64url')
    const passwordHash = hashPassword(seedPassword)
    await client.query(
      `INSERT INTO admin_users (id, username, email, password_hash, full_name, is_active, last_login_at)
       VALUES ($1, $2, $3, $4, $5, true, NOW())
       ON CONFLICT (id) DO NOTHING`,
      [
        IDS.adminUser,
        'edmark',
        'edmark@example.com',
        passwordHash,
        'Edmark Talingting',
      ],
    )

    // 2. media_assets
    await client.query(
      `INSERT INTO media_assets (id, file_name, storage_key, file_url, mime_type, file_size, width, height, alt_text, folder, uploaded_by)
       VALUES
         ($1, 'portrait-placeholder.svg', 'profile/portrait-placeholder.svg', '/art/portrait-placeholder.svg', 'image/svg+xml', 4820, 800, 1000, 'Portrait of Edmark Talingting', 'profile', $4),
         ($2, 'project-one.svg', 'projects/project-one.svg', '/art/project-one.svg', 'image/svg+xml', 6140, 1200, 750, 'Ensemble platform overview graphic', 'projects', $4),
         ($3, 'project-three.svg', 'labs/project-three.svg', '/art/project-three.svg', 'image/svg+xml', 5830, 1200, 750, 'VLAN and Routing network topology diagram', 'labs', $4)
       ON CONFLICT (id) DO NOTHING`,
      [
        IDS.mediaPortrait,
        IDS.mediaProjectCover,
        IDS.mediaLabDiagram,
        IDS.adminUser,
      ],
    )

    // Attach avatar_media_id to admin_users
    await client.query(
      `UPDATE admin_users SET avatar_media_id = $1 WHERE id = $2 AND avatar_media_id IS NULL`,
      [IDS.mediaPortrait, IDS.adminUser],
    )

    // 3. admin_sessions
    const sessionTokenHash = hashToken(
      `seed-session-${crypto.randomBytes(16).toString('hex')}`,
    )
    await client.query(
      `INSERT INTO admin_sessions (id, admin_user_id, session_token_hash, ip_address, user_agent, expires_at)
       VALUES ($1, $2, $3, '127.0.0.1', 'Portfolio Seed Script', NOW() + INTERVAL '7 days')
       ON CONFLICT (id) DO NOTHING`,
      [IDS.session, IDS.adminUser, sessionTokenHash],
    )

    // 4. audit_logs
    await client.query(
      `INSERT INTO audit_logs (id, admin_user_id, action, entity_type, entity_id, description, ip_address)
       VALUES
         ($1, $3, 'LOGIN', 'admin_users', $3, 'Initial seeded admin login event', '127.0.0.1'),
         ($2, $3, 'CREATE_PROJECT', 'projects', $4, 'Seeded Ensemble capstone project', '127.0.0.1')
       ON CONFLICT (id) DO NOTHING`,
      [IDS.auditLogin, IDS.auditProject, IDS.adminUser, IDS.projectEnsemble],
    )

    // 5. profile
    await client.query(
      `INSERT INTO profile (id, full_name, professional_title, short_bio, about_content, location, email, profile_media_id, availability_status, availability_text)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (id) DO NOTHING`,
      [
        IDS.profile,
        'Edmark Talingting',
        'Software Developer · IT Support · Systems',
        'I build software, troubleshoot systems, and turn technical problems into solutions.',
        'IT student and developer at Cebu Technological University focused on practical backend development, IT support, networking, and systems administration.',
        'Cebu, Philippines',
        'edmark@example.com',
        IDS.mediaPortrait,
        'open',
        'Open to opportunities · Entry-level / Fresh Graduate',
      ],
    )

    // 6. social_links
    await client.query(
      `INSERT INTO social_links (id, profile_id, platform, label, url, display_order, is_visible)
       VALUES
         ($1, $4, 'GitHub', 'GitHub', 'https://github.com/your-username', 1, true),
         ($2, $4, 'LinkedIn', 'LinkedIn', 'https://www.linkedin.com/in/your-profile/', 2, true),
         ($3, $4, 'Email', 'Email', 'mailto:edmark@example.com', 3, true)
       ON CONFLICT (id) DO NOTHING`,
      [IDS.socialGithub, IDS.socialLinkedin, IDS.socialEmail, IDS.profile],
    )

    // 7. website_settings
    const settingsSeed = [
      ['site_name', JSON.stringify('Edmark Talingting Portfolio'), 'Global website name'],
      ['site_description', JSON.stringify('Personal IT portfolio and technical projects'), 'Default site description'],
      ['accent_color', JSON.stringify('#B38B6D'), 'Swiss accent rule and hover color'],
      ['maintenance_mode', JSON.stringify(false), 'Toggle public maintenance page'],
      ['timezone', JSON.stringify('Asia/Manila'), 'Default display timezone'],
      ['show_labs', JSON.stringify(true), 'Display Labs & Technical Learning section'],
    ]
    for (const [key, value, description] of settingsSeed) {
      await client.query(
        `INSERT INTO website_settings (setting_key, setting_value, description, updated_by)
         VALUES ($1, $2::jsonb, $3, $4)
         ON CONFLICT (setting_key) DO NOTHING`,
        [key, value, description, IDS.adminUser],
      )
    }

    // 8. projects
    await client.query(
      `INSERT INTO projects (
         id, title, slug, short_description, overview, problem_statement, solution_description,
         my_role, responsibilities, challenges, lessons_learned, architecture_description,
         architecture_media_id, cover_media_id, category, project_type, live_url, repository_url,
         is_featured, display_order, status, published_at
       )
       VALUES
         (
           $1, 'Ensemble', 'ensemble',
           'Collaborative video editing and creator platform with real-time chat, KYC, payments, and RAG support.',
           'Ensemble connects creators and freelance video editors in one structured workspace.',
           'Scattered chat apps, manual invoicing, and unverified collaborators slow down production.',
           'Unified role-based workspaces, real-time messaging, KYC, milestone payments, and an AI RAG assistant.',
           'Project Manager · Backend Developer',
           'Authentication, Chat system, RAG chatbot, KYC integration, Payment integration, Admin features',
           'Keeping webhook-driven KYC and payment transitions idempotent under retries.',
           'Clear API contracts and defensive webhook handling prevent integration bugs.',
           'Client Web App -> Node.js/Express API & WebSockets -> PostgreSQL, Redis, External KYC/Payment Webhooks',
           $4, $3, 'web_application', 'capstone',
           'https://your-demo-link.example.com', 'https://github.com/your-username/ensemble',
           true, 1, 'published', NOW()
         ),
         (
           $2, 'Backend & API Services', 'backend-api-services',
           'Modular REST API architecture with PostgreSQL migrations and JWT authentication.',
           'Structured Node.js and Express API service built for clean maintainability.',
           'Ad-hoc backends mix SQL, validation, and routing together, making debugging difficult.',
           'Layered routes, service modules, parameterized PostgreSQL queries, and centralized error middleware.',
           'Backend Developer',
           'API design, PostgreSQL schema migrations, JWT auth middleware, integration testing',
           'Standardizing error payloads across validation and database failures.',
           'Versioned migrations keep local and deployed schemas synchronized.',
           'Express Router -> Auth/Validation Middleware -> Domain Services -> PostgreSQL',
           NULL, $3, 'backend_api', 'personal',
           NULL, 'https://github.com/your-username/backend-api',
           true, 2, 'published', NOW()
         )
       ON CONFLICT (id) DO NOTHING`,
      [
        IDS.projectEnsemble,
        IDS.projectApi,
        IDS.mediaProjectCover,
        IDS.mediaLabDiagram,
      ],
    )

    // 9. project_images
    await client.query(
      `INSERT INTO project_images (id, project_id, media_id, caption, display_order)
       VALUES ($1, $2, $3, 'Ensemble workspace and collaboration overview', 1)
       ON CONFLICT (id) DO NOTHING`,
      [IDS.projectImage, IDS.projectEnsemble, IDS.mediaProjectCover],
    )

    // 10. skills
    await client.query(
      `INSERT INTO skills (id, name, category, description, experience_level, icon_name, display_order, is_visible)
       VALUES
         ($1, 'Node.js', 'Backend', 'Used for backend APIs, application logic, integrations, and real-time functionality.', 'project_experience', 'nodejs', 1, true),
         ($2, 'PostgreSQL', 'Database', 'Designed relational schemas, migrations, and indexed queries for backend apps.', 'project_experience', 'postgresql', 2, true),
         ($3, 'VLAN & Routing', 'Networking', 'Practiced network configuration, subnetting, VLANs, routing, and troubleshooting.', 'hands_on_practice', 'network', 3, true)
       ON CONFLICT (id) DO NOTHING`,
      [IDS.skillNode, IDS.skillPostgres, IDS.skillNetworking],
    )

    // 11. project_skills
    await client.query(
      `INSERT INTO project_skills (project_id, skill_id)
       VALUES ($1, $2), ($1, $3)
       ON CONFLICT (project_id, skill_id) DO NOTHING`,
      [IDS.projectEnsemble, IDS.skillNode, IDS.skillPostgres],
    )

    // 12. experiences
    await client.query(
      `INSERT INTO experiences (
         id, position_title, organization_name, employment_type, location,
         description, responsibilities, achievements, start_date, end_date,
         is_current, display_order, status
       )
       VALUES
         (
           $1, 'IT Support Intern', 'MSY Corporation', 'internship', 'Cebu, Philippines',
           'Supported employee workstations, Windows software, networking, hardware, Office 365, and cloud migration.',
           'Troubleshooting employee computers; Windows and software support; Network connectivity; Printer, CCTV, and hardware support; Office 365 support; Cloud migration assistance',
           'Documented recurring workstation and printer troubleshooting steps for faster resolution.',
           '2023-06-01', '2023-09-30', false, 1, 'published'
         ),
         (
           $2, 'Freelance Minecraft Configurator', 'Freelance', 'freelance', 'Remote',
           'Configured custom game servers based on client requirements and resolved technical configuration conflicts.',
           'Server configuration; Client requirements; Technical problem solving',
           NULL,
           '2024-01-01', '2025-06-01', false, 2, 'published'
         )
       ON CONFLICT (id) DO NOTHING`,
      [IDS.expInternship, IDS.expFreelance],
    )

    // 13. experience_skills
    await client.query(
      `INSERT INTO experience_skills (experience_id, skill_id)
       VALUES ($1, $2)
       ON CONFLICT (experience_id, skill_id) DO NOTHING`,
      [IDS.expInternship, IDS.skillNetworking],
    )

    // 14. education
    await client.query(
      `INSERT INTO education (
         id, institution_name, degree, program, location, description,
         achievements, start_date, end_date, is_current, display_order, status
       )
       VALUES (
         $1, 'Cebu Technological University', 'Bachelor of Science',
         'Information Technology', 'Cebu, Philippines',
         'Coursework and hands-on labs in software development, databases, networking, systems administration, and IT support.',
         'Capstone Project Manager — Ensemble Platform',
         '2023-08-01', '2027-05-31', true, 1, 'published'
       )
       ON CONFLICT (id) DO NOTHING`,
      [IDS.educationCtu],
    )

    // 15. labs
    await client.query(
      `INSERT INTO labs (
         id, title, slug, short_description, objective, environment_description,
         operating_systems, tools, difficulty, architecture_description,
         architecture_media_id, procedure, configuration, testing_method,
         results, troubleshooting_notes, lessons_learned, category,
         is_featured, display_order, status, published_at
       )
       VALUES (
         $1, 'VLAN & Routing Lab', 'vlan-routing-lab',
         'Segmented a simulated office LAN into VLANs with 802.1Q trunking and router-on-a-stick routing.',
         'Verify Layer 2 VLAN isolation and Layer 3 inter-VLAN routing across department subnets.',
         'Simulated topology with 1 router, 1 Layer 2 switch, and 3 VLAN host groups.',
         'Cisco IOS (Simulated)', 'Cisco Packet Tracer, IPv4 CIDR Worksheet',
         'beginner', 'Router R1 subinterfaces -> 802.1Q Trunk -> Switch SW1 -> VLAN 10/20/30',
         $2,
         'Plan subnet table, create VLANs on SW1, configure trunk uplink, create R1 subinterfaces, test reachability.',
         'interface GigabitEthernet0/0.10\n encapsulation dot1Q 10\n ip address 192.168.10.1 255.255.255.0',
         'Verified via show vlan brief, show interfaces trunk, show ip route, and cross-VLAN ping.',
         'Hosts communicated within VLANs and routed cleanly across VLANs via R1.',
         'Inter-VLAN ping failed initially because the switch uplink was still in access mode; switching to trunk mode fixed it.',
         'Always verify Layer 2 trunk status before debugging Layer 3 routing tables.',
         'networking', true, 1, 'published', NOW()
       )
       ON CONFLICT (id) DO NOTHING`,
      [IDS.labVlan, IDS.mediaLabDiagram],
    )

    // 16. lab_steps
    await client.query(
      `INSERT INTO lab_steps (id, lab_id, step_number, title, description, command_text, expected_result)
       VALUES
         ($1, $3, 1, 'Create VLANs on Switch SW1', 'Define VLAN 10 (Admin), VLAN 20 (Staff), and VLAN 30 (Servers).', 'vlan 10\nname Admin', 'VLANs appear as active in show vlan brief.'),
         ($2, $3, 2, 'Configure 802.1Q Trunk Uplink', 'Enable trunk mode on the switch interface connected to Router R1.', 'interface g0/1\nswitchport mode trunk', 'Port G0/1 is listed as trunking in show interfaces trunk.')
       ON CONFLICT (id) DO NOTHING`,
      [IDS.labStep1, IDS.labStep2, IDS.labVlan],
    )

    // 17. lab_images
    await client.query(
      `INSERT INTO lab_images (id, lab_id, media_id, caption, display_order)
       VALUES ($1, $2, $3, 'VLAN & Routing Lab topology diagram', 1)
       ON CONFLICT (id) DO NOTHING`,
      [IDS.labImage1, IDS.labVlan, IDS.mediaLabDiagram],
    )

    // 18. lab_skills
    await client.query(
      `INSERT INTO lab_skills (lab_id, skill_id)
       VALUES ($1, $2)
       ON CONFLICT (lab_id, skill_id) DO NOTHING`,
      [IDS.labVlan, IDS.skillNetworking],
    )

    // 19. articles
    await client.query(
      `INSERT INTO articles (
         id, title, slug, excerpt, content, cover_media_id, category, author_id,
         seo_title, seo_description, is_featured, status, published_at
       )
       VALUES (
         $1, 'How I Configured My First VLAN Lab', 'how-i-configured-my-first-vlan-lab',
         'Breaking a flat network into segmented VLANs and fixing the switchport mistake that blocked inter-VLAN pings.',
         $4,
         $2, 'Networking', $3,
         'How I Configured My First VLAN Lab — Edmark',
         'Step-by-step notes on configuring VLANs, 802.1Q trunks, and router-on-a-stick routing.',
         true, 'published', NOW()
       )
       ON CONFLICT (id) DO NOTHING`,
      [
        IDS.articleVlan,
        IDS.mediaLabDiagram,
        IDS.adminUser,
        '## Why Segment a Network?\n\nSplitting a flat LAN into VLAN 10, 20, and 30 improved isolation and address planning.\n\n## Key Takeaway\n\nAlways check `show interfaces trunk` first.',
      ],
    )

    // 20. tags
    await client.query(
      `INSERT INTO tags (id, name, slug)
       VALUES
         ($1, 'VLAN', 'vlan'),
         ($2, 'Networking', 'networking')
       ON CONFLICT (id) DO NOTHING`,
      [IDS.tagVlan, IDS.tagNetworking],
    )

    // 21. article_tags
    await client.query(
      `INSERT INTO article_tags (article_id, tag_id)
       VALUES ($1, $2), ($1, $3)
       ON CONFLICT (article_id, tag_id) DO NOTHING`,
      [IDS.articleVlan, IDS.tagVlan, IDS.tagNetworking],
    )

    // 22. contact_messages
    await client.query(
      `INSERT INTO contact_messages (
         id, sender_name, sender_email, subject, message_body, status, ip_address, user_agent
       )
       VALUES (
         $1, 'Sarah Johnson', 'sarah.johnson@example-tech.com', 'Junior IT Position',
         'Hi Edmark, we reviewed your portfolio and Ensemble case study. Would you be available for an introductory call next week?',
         'unread', '127.0.0.1', 'Mozilla/5.0'
       )
       ON CONFLICT (id) DO NOTHING`,
      [IDS.contactMessage1],
    )

    // 23. certificates media & sample credentials
    await client.query(
      `INSERT INTO media_assets (id, file_name, storage_key, file_url, mime_type, file_size, width, height, alt_text, folder, uploaded_by)
       VALUES ($1, 'certificate-default.svg', 'certificates/certificate-default.svg', '/art/certificate-default.svg', 'image/svg+xml', 2480, 960, 640, 'Certificate preview graphic', 'certificates', $2)
       ON CONFLICT (id) DO NOTHING`,
      [IDS.mediaCertDefault, IDS.adminUser],
    )

    await client.query(
      `INSERT INTO certificates (
         id, title, issuer, category, description, credential_id, verification_url,
         issue_date, expiration_date, media_asset_id, is_featured, is_published, sort_order
       )
       VALUES
         (
           $1, 'Networking Fundamentals & VLAN Administration', 'Cisco Networking Academy', 'Networking',
           'Completed structured labs covering IPv4 subnetting, 802.1Q VLAN trunking, inter-VLAN routing, and switch diagnostics.',
           'CNA-NET-2026-0142', 'https://www.credly.com/badges/example-networking-fundamentals',
           '2026-03-15', NULL, $5, true, true, 1
         ),
         (
           $2, 'Backend Web Development with Node.js & PostgreSQL', 'freeCodeCamp', 'Development',
           'Built relational schemas, REST APIs, authentication flows, and server-side validation through graded backend projects.',
           'FCC-BE-2025-8821', 'https://www.freecodecamp.org/certification/example/back-end-development-and-apis',
           '2025-11-20', NULL, $5, true, true, 2
         ),
         (
           $3, 'IT Support & Workstation Troubleshooting Training', 'MSY Corporation Internship Program', 'IT Support',
           'Hands-on training in Windows diagnostics, Office 365 administration, printer and CCTV maintenance, and structured ticket resolution.',
           NULL, NULL,
           '2023-08-10', NULL, $5, true, true, 3
         ),
         (
           $4, 'Cloud Infrastructure & Security Foundations', 'AWS Educate', 'Cloud',
           'Draft credential record covering IAM basics, virtual networking, and cloud deployment concepts.',
           NULL, NULL,
           '2026-06-01', NULL, $5, false, false, 4
         )
       ON CONFLICT (id) DO NOTHING`,
      [
        IDS.certNetworking,
        IDS.certBackend,
        IDS.certItSupport,
        IDS.certCloudDraft,
        IDS.mediaCertDefault,
      ],
    )

    await client.query('COMMIT')
    console.log('Seeded all 23 Portfolio CMS tables successfully.')
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Database seeding failed:', error)
    process.exitCode = 1
  } finally {
    await client.end()
  }
}

seed()
