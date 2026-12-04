'use client'

import { Link } from 'react-router-dom'
import { useState } from 'react'
import ThemeToggle from '@/components/layout/theme-toggle'
import { usePortfolioData } from '@/context/portfolio-data'

const links = [
  { to: '/#home', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/skills', label: 'Skills' },
  { to: '/experience', label: 'Experience' },
  { to: '/certificates', label: 'Certificates' },
  { to: '/labs', label: 'Labs' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
  { to: '/#resume', label: 'CV', className: 'nav-cv' },
]

export default function SiteHeader() {
  const { profile, settings } = usePortfolioData()
  const [menuOpen, setMenuOpen] = useState(false)
  const initials = profile.fullName.slice(0, 2).toUpperCase() || 'ED'
  const hasCustomLogo = Boolean(settings.logoUrl && settings.logoUrl !== '/icon.svg')

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link
          aria-label={`${profile.firstName} — go to home`}
          className="wordmark"
          to="/#home"
          onClick={() => setMenuOpen(false)}
        >
          <span aria-hidden="true" className="wordmark-seal">
            {hasCustomLogo ? (
              <img
                alt=""
                className="wordmark-logo-img"
                src={settings.logoUrl}
              />
            ) : (
              initials
            )}
          </span>
          <span>{profile.firstName}</span>
        </Link>
        <div className="header-actions">
          <nav
            aria-label="Main navigation"
            className={`site-nav${menuOpen ? ' is-open' : ''}`}
            id="main-navigation"
          >
            {links.map((link) => (
              <Link
                className={link.className}
                key={link.to}
                onClick={() => setMenuOpen(false)}
                to={link.to}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
          <button
            aria-controls="main-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            type="button"
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}
