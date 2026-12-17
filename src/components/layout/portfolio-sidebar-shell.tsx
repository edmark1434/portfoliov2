'use client'

import { useEffect, useState, type PropsWithChildren } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Download,
  FolderKanban,
  Globe,
  Home,
  Layers,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Terminal,
  User,
  X,
} from 'lucide-react'
import ThemeToggle from '@/components/layout/theme-toggle'
import { usePortfolioData } from '@/context/portfolio-data'

const SUBPAGE_LABELS: Array<{ prefix: string; label: string }> = [
  { prefix: '/projects/', label: 'Project Case Study' },
  { prefix: '/projects', label: 'Projects' },
  { prefix: '/work', label: 'Projects' },
  { prefix: '/labs/', label: 'Technical Lab' },
  { prefix: '/labs', label: 'Labs & Systems' },
  { prefix: '/experience', label: 'Experience & Education' },
  { prefix: '/skills', label: 'Skills & Stack' },
  { prefix: '/certificates', label: 'Certificates & Achievements' },
  { prefix: '/blog/', label: 'Article' },
  { prefix: '/blog', label: 'Articles & Notes' },
  { prefix: '/about', label: 'About' },
  { prefix: '/contact', label: 'Contact' },
  { prefix: '/explore', label: 'Explore' },
]

function getSubpageLabel(pathname: string): string {
  const match = SUBPAGE_LABELS.find((entry) => pathname.startsWith(entry.prefix))
  return match ? match.label : 'Portfolio'
}

export default function PortfolioSidebarShell({ children }: PropsWithChildren) {
  const { pathname } = useLocation()
  const { profile, projects, labs, certificates } = usePortfolioData()
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDrawerOpen(false)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [pathname])

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  const handle = `@${profile.firstName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'edmark'}`
  const isHome = pathname === '/'

  const navItems = [
    { to: '/', label: 'Home', icon: Home, end: true },
    {
      to: '/projects',
      label: 'Projects',
      icon: FolderKanban,
      badge: projects.length > 0 ? projects.length : undefined,
    },
    {
      to: '/labs',
      label: 'Labs & Systems',
      icon: Terminal,
      badge: labs.length > 0 ? labs.length : undefined,
    },
    { to: '/experience', label: 'Experience', icon: Briefcase },
    { to: '/skills', label: 'Skills', icon: Layers },
    {
      to: '/certificates',
      label: 'Certificates',
      icon: Award,
      badge: certificates.length > 0 ? certificates.length : undefined,
    },
    { to: '/blog', label: 'Articles', icon: BookOpen },
    { to: '/about', label: 'About', icon: User },
    { to: '/contact', label: 'Contact', icon: Mail },
  ]

  const extraWebsiteLink = profile.otherLinks.find((item) => item.label && item.url)

  return (
    <div className="portfolio-shell">
      {/* Mobile Sticky Topbar */}
      <header className="portfolio-mobile-bar">
        <button
          aria-controls="portfolio-sidebar"
          aria-expanded={drawerOpen}
          aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="portfolio-mobile-menu-btn"
          onClick={() => setDrawerOpen((open) => !open)}
          type="button"
        >
          {drawerOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        <Link className="portfolio-mobile-brand" to="/">
          <img
            alt={profile.fullName}
            className="portfolio-mobile-avatar"
            src={profile.photoUrl || '/art/portrait-placeholder.svg'}
          />
          <span>{profile.fullName}</span>
          <BadgeCheck aria-hidden="true" className="portfolio-verified-icon" size={15} />
        </Link>

        <div className="portfolio-mobile-actions">
          <ThemeToggle />
          <Link className="portfolio-mobile-cta" to="/contact">
            Hire / Contact
          </Link>
        </div>
      </header>

      {drawerOpen && (
        <button
          aria-label="Close navigation drawer"
          className="portfolio-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          type="button"
        />
      )}

      {/* Persistent Left Sidebar */}
      <aside
        aria-label="Portfolio navigation"
        className={`portfolio-sidebar${drawerOpen ? ' is-open' : ''}`}
        id="portfolio-sidebar"
      >
        <div className="portfolio-sidebar-identity">
          <Link className="portfolio-sidebar-avatar-link" to="/">
            <img
              alt={profile.fullName}
              className="portfolio-sidebar-avatar"
              src={profile.photoUrl || '/art/portrait-placeholder.svg'}
            />
          </Link>

          <div className="portfolio-sidebar-name-row">
            <Link className="portfolio-sidebar-name" to="/">
              {profile.fullName}
            </Link>
            <BadgeCheck
              aria-label="Verified profile"
              className="portfolio-verified-icon"
              size={17}
            />
          </div>

          <p className="portfolio-sidebar-meta">
            <span>{handle}</span>
            {profile.location && (
              <>
                <span aria-hidden="true">·</span>
                <span className="portfolio-sidebar-loc">
                  <MapPin aria-hidden="true" size={11} />
                  {profile.location}
                </span>
              </>
            )}
          </p>

          {/* Circular Social & Theme Icon Row */}
          <div className="portfolio-sidebar-icon-row">
            {profile.githubUrl && (
              <a
                aria-label="GitHub profile"
                className="portfolio-circle-btn"
                href={profile.githubUrl}
                rel="noreferrer"
                target="_blank"
                title="GitHub"
              >
                <svg aria-hidden="true" fill="currentColor" height="16" viewBox="0 0 24 24" width="16">
                  <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.36 9.36 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
                </svg>
              </a>
            )}
            {profile.linkedinUrl && (
              <a
                aria-label="LinkedIn profile"
                className="portfolio-circle-btn"
                href={profile.linkedinUrl}
                rel="noreferrer"
                target="_blank"
                title="LinkedIn"
              >
                <svg aria-hidden="true" fill="currentColor" height="15" viewBox="0 0 24 24" width="15">
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A2 2 0 1 0 5.3 7.5A2 2 0 0 0 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                </svg>
              </a>
            )}
            {profile.email && (
              <a
                aria-label="Email directly"
                className="portfolio-circle-btn"
                href={`mailto:${profile.email}`}
                title="Email"
              >
                <Mail aria-hidden="true" size={15} />
              </a>
            )}
            {extraWebsiteLink && (
              <a
                aria-label={extraWebsiteLink.label}
                className="portfolio-circle-btn"
                href={extraWebsiteLink.url}
                rel="noreferrer"
                target="_blank"
                title={extraWebsiteLink.label}
              >
                <Globe aria-hidden="true" size={15} />
              </a>
            )}
            <ThemeToggle />
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary sections" className="portfolio-sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                className={({ isActive }) =>
                  `portfolio-nav-item${isActive ? ' is-active' : ''}`
                }
                end={item.end}
                key={item.to}
                to={item.to}
              >
                <Icon aria-hidden="true" className="portfolio-nav-icon" size={17} />
                <span className="portfolio-nav-label">{item.label}</span>
                {item.badge !== undefined && (
                  <span className="portfolio-nav-badge">{item.badge}</span>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Sidebar Footer Actions */}
        <div className="portfolio-sidebar-footer">
          {profile.resumeFileUrl ? (
            <a
              className="portfolio-cv-btn"
              download={profile.resumeFileName || true}
              href={profile.resumeFileUrl}
            >
              <Download aria-hidden="true" size={15} />
              <span>Download Resume</span>
            </a>
          ) : (
            <Link className="portfolio-cv-btn" to="/contact">
              <MessageSquare aria-hidden="true" size={15} />
              <span>Request Resume</span>
            </Link>
          )}
          <p className="portfolio-sidebar-copyright">
            © {new Date().getFullYear()} {profile.firstName} · All rights reserved
          </p>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="portfolio-shell-main" id="main-content" tabIndex={-1}>
        {!isHome && (
          <div className="portfolio-subpage-bar">
            <Link className="portfolio-back-overview" to="/">
              <ArrowLeft aria-hidden="true" size={15} />
              <span>Back to Overview</span>
            </Link>
            <span className="portfolio-subpage-crumb">
              {getSubpageLabel(pathname)}
            </span>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
