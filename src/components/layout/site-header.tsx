'use client'

import { Link } from 'react-router-dom'
import { useState } from 'react'
import ThemeToggle from '@/components/layout/theme-toggle'
import { usePortfolioData } from '@/context/portfolio-data'

export default function SiteHeader() {
  const { certificates, profile, settings } = usePortfolioData()
  const [menuOpen, setMenuOpen] = useState(false)
  const initials = profile.fullName.slice(0, 2).toUpperCase() || 'ED'
  const hasCustomLogo = Boolean(settings.logoUrl && settings.logoUrl !== '/icon.svg')
  const links = [
    { to: '/#home', label: 'Intro' },
    ...(settings.sectionVisibility.highlights
      ? [{ to: '/#highlights', label: 'Highlights' }]
      : []),
    ...(settings.sectionVisibility.projects
      ? [{ to: '/#projects', label: 'Projects' }]
      : []),
    ...(settings.sectionVisibility.skills
      ? [{ to: '/#skills', label: 'What I Do' }]
      : []),
    ...(settings.sectionVisibility.experience
      ? [{ to: '/#experience', label: 'Experience' }]
      : []),
    ...(certificates.some((certificate) => certificate.isPublished && certificate.isFeatured)
      ? [{ to: '/#certificates', label: 'Certificates' }]
      : []),
    ...(settings.sectionVisibility.contact
      ? [
          { to: '/#contact', label: 'Contact' },
          { to: '/#resume', label: 'CV', className: 'nav-cv' },
        ]
      : []),
  ]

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
