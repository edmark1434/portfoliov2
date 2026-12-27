'use client'

import { useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Bell, X } from 'lucide-react'
import { useAdminAuth } from '@/context/admin-auth'
import { useAdminStore } from '@/context/admin-store'

type NavItem = {
  to: string
  label: string
  badge?: number
}

type NavGroup = {
  heading: string
  items: NavItem[]
}

const routeTitles: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/dashboard': 'Dashboard',
  '/admin/overview': 'Website Overview',
  '/admin/projects': 'Projects',
  '/admin/experience': 'Experience',
  '/admin/education': 'Education',
  '/admin/skills': 'Skills',
  '/admin/labs': 'Labs & Case Studies',
  '/admin/blog': 'Blog / Articles',
  '/admin/certificates': 'Certificates',
  '/admin/about': 'About & Journey',
  '/admin/tech-logos': 'Logo Loop',
  '/admin/media': 'Media Library',
  '/admin/messages': 'Messages',
  '/admin/profile': 'Profile',
  '/admin/settings': 'Website Settings',
  '/admin/security': 'Security',
}

export default function AdminLayout({ children }: PropsWithChildren) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAdminAuth()
  const { state, dbStatus } = useAdminStore()

  useEffect(() => {
    if (!sidebarOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
        setNotificationsOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [sidebarOpen])

  useEffect(() => {
    if (!notificationsOpen) return
    const onMouseDown = (event: MouseEvent) => {
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotificationsOpen(false)
      }
    }
    document.addEventListener('mousedown', onMouseDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [notificationsOpen])

  const unreadMessages = state.messages.filter(
    (m) => !m.read && !m.archived && !m.spam,
  )
  const pageTitle =
    pathname === '/admin/projects/new'
      ? 'Add Project'
      : pathname.startsWith('/admin/projects/') && pathname.endsWith('/edit')
        ? 'Edit Project'
        : pathname === '/admin/experience/new'
          ? 'Add Experience'
          : pathname.startsWith('/admin/experience/') && pathname.endsWith('/edit')
            ? 'Edit Experience'
            : pathname === '/admin/education/new'
              ? 'Add Education'
              : pathname.startsWith('/admin/education/') && pathname.endsWith('/edit')
                ? 'Edit Education'
                : pathname === '/admin/skills/new'
                  ? 'Add Skill'
                  : pathname.startsWith('/admin/skills/') && pathname.endsWith('/edit')
                    ? 'Edit Skill'
                    : pathname === '/admin/labs/new'
                      ? 'Add Lab'
                      : pathname.startsWith('/admin/labs/') && pathname.endsWith('/edit')
                        ? 'Edit Lab'
                        : pathname === '/admin/blog/new'
                          ? 'Create Article'
                          : pathname.startsWith('/admin/blog/') && pathname.endsWith('/edit')
                            ? 'Article Editor'
                            : pathname === '/admin/certificates/new'
                              ? 'Add Certificate'
                              : pathname.startsWith('/admin/certificates/') && pathname.endsWith('/edit')
                                ? 'Edit Certificate'
                                : routeTitles[pathname] ?? 'Dashboard'

  const navGroups: NavGroup[] = [
    {
      heading: 'MAIN',
      items: [
        { to: '/admin/dashboard', label: 'Dashboard' },
        { to: '/admin/overview', label: 'Website Overview' },
      ],
    },
    {
      heading: 'CONTENT MANAGEMENT',
      items: [
        { to: '/admin/projects', label: 'Projects' },
        { to: '/admin/experience', label: 'Experience' },
        { to: '/admin/education', label: 'Education' },
        { to: '/admin/skills', label: 'Skills' },
        { to: '/admin/labs', label: 'Labs & Case Studies' },
        { to: '/admin/blog', label: 'Blog / Articles' },
        { to: '/admin/certificates', label: 'Certificates' },
        { to: '/admin/about', label: 'About & Journey' },
        { to: '/admin/tech-logos', label: 'Logo Loop' },
        { to: '/admin/media', label: 'Media Library' },
      ],
    },
    {
      heading: 'COMMUNICATION',
      items: [
        {
          to: '/admin/messages',
          label: 'Messages',
          badge: unreadMessages.length > 0 ? unreadMessages.length : undefined,
        },
      ],
    },
    {
      heading: 'CONFIGURATION',
      items: [
        { to: '/admin/profile', label: 'Profile' },
        { to: '/admin/settings', label: 'Website Settings' },
        { to: '/admin/security', label: 'Security' },
      ],
    },
  ]

  async function handleLogout() {
    setSidebarOpen(false)
    await logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-shell">
      {sidebarOpen && (
        <button
          aria-label="Close sidebar overlay"
          className="admin-backdrop"
          onClick={() => setSidebarOpen(false)}
          type="button"
        />
      )}

      <aside
        aria-label="Admin sidebar navigation"
        className={`admin-sidebar${sidebarOpen ? ' is-open' : ''}`}
      >
        <div className="admin-brand">
          <Link
            className="admin-brand-link"
            onClick={() => setSidebarOpen(false)}
            to="/admin/dashboard"
          >
            <span aria-hidden="true" className="admin-brand-mark">
              ED
            </span>
            <span>
              <strong>Edmark Portfolio</strong>
              <small>Admin workspace</small>
            </span>
          </Link>
          <button
            aria-label="Close sidebar"
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <nav className="admin-nav" data-lenis-prevent>
          {navGroups.map((group) => (
            <div className="admin-nav-group" key={group.heading}>
              <p className="admin-nav-heading">{group.heading}</p>
              <ul className="admin-nav-list">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      className={({ isActive }) =>
                        `admin-nav-link${isActive ? ' is-active' : ''}`
                      }
                      onClick={() => setSidebarOpen(false)}
                      to={item.to}
                    >
                      <span>{item.label}</span>
                      {item.badge !== undefined && (
                        <span className="admin-nav-badge">{item.badge}</span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-status">
            <span className="admin-eyebrow">Database</span>
            <span
              className={`admin-status ${dbStatus === 'connected' ? 'admin-status--published' : 'admin-status--draft'}`}
              title={
                dbStatus === 'connected'
                  ? 'Connected to PostgreSQL API'
                  : 'API server offline — saving to browser localStorage'
              }
            >
              {dbStatus === 'connected'
                ? 'DB Connected'
                : dbStatus === 'connecting'
                  ? 'Connecting…'
                  : 'Local Mode'}
            </span>
          </div>
          <Link
            className="admin-footer-action"
            onClick={() => setSidebarOpen(false)}
            to="/"
          >
            View Website <span aria-hidden="true">↗</span>
          </Link>
          <button
            className="admin-footer-action admin-footer-logout"
            onClick={handleLogout}
            type="button"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              aria-expanded={sidebarOpen}
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              className="admin-menu-btn"
              onClick={() => setSidebarOpen((open) => !open)}
              type="button"
            >
              <span />
              <span />
            </button>
            <div className="admin-topbar-heading">
              <nav aria-label="Breadcrumb" className="admin-breadcrumbs">
                <span>Admin</span>
                <span aria-hidden="true">/</span>
                <span>{pageTitle}</span>
              </nav>
              <h1 className="admin-topbar-title">{pageTitle}</h1>
            </div>
          </div>

          <div className="admin-topbar-right">
            <span
              className={`admin-status admin-topbar-status ${dbStatus === 'connected' ? 'admin-status--published' : 'admin-status--draft'}`}
              title={
                dbStatus === 'connected'
                  ? 'Connected to PostgreSQL API'
                  : 'API server offline — saving to browser localStorage'
              }
            >
              {dbStatus === 'connected'
                ? 'DB Connected'
                : dbStatus === 'connecting'
                  ? 'Connecting…'
                  : 'Local Mode'}
            </span>
            <Link className="admin-topbar-link" to="/">
              View Website <span aria-hidden="true">↗</span>
            </Link>

            <div className="admin-notif-wrap" ref={notifRef}>
              <button
                aria-expanded={notificationsOpen}
                aria-label={`Notifications (${unreadMessages.length} unread)`}
                className="admin-icon-btn"
                onClick={() => setNotificationsOpen((open) => !open)}
                type="button"
              >
                <Bell aria-hidden="true" size={15} />
                <span className="admin-notif-label">Inbox</span>
                <span className="admin-notif-count">{unreadMessages.length}</span>
              </button>

              {notificationsOpen && (
                <div className="admin-notif-popover" role="region" aria-label="Unread notifications">
                  <div className="admin-notif-header">
                    <span className="mono-label">Unread messages</span>
                    <Link
                      className="admin-inline-link"
                      onClick={() => setNotificationsOpen(false)}
                      to="/admin/messages"
                    >
                      Open all →
                    </Link>
                  </div>
                  {unreadMessages.length === 0 ? (
                    <p className="admin-notif-empty">No unread messages.</p>
                  ) : (
                    <ul className="admin-notif-list">
                      {unreadMessages.slice(0, 3).map((msg) => (
                        <li key={msg.id}>
                          <Link
                            onClick={() => setNotificationsOpen(false)}
                            to="/admin/messages"
                          >
                            <strong>{msg.subject}</strong>
                            <span>{msg.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <Link
              aria-label="Admin profile"
              className="admin-profile-pill"
              to="/admin/profile"
            >
              <span aria-hidden="true" className="admin-profile-avatar">
                {(user?.fullName || state.profile.fullName || 'ED')
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <span className="admin-profile-name">
                {user?.fullName || state.profile.fullName}
              </span>
            </Link>
          </div>
        </header>

        <main className="admin-main">{children}</main>
      </div>
    </div>
  )
}
