import { Link } from 'react-router-dom'
import SocialLinks from '@/components/layout/social-links'
import { usePortfolioData } from '@/context/portfolio-data'

const primaryLinks = [
  { to: '/#home', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/skills', label: 'Skills' },
  { to: '/experience', label: 'Experience' },
  { to: '/certificates', label: 'Certificates' },
  { to: '/labs', label: 'Labs' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
]

export default function SiteFooter() {
  const { profile, settings } = usePortfolioData()
  const initials = profile.fullName.slice(0, 2).toUpperCase() || 'ED'
  const hasCustomLogo = Boolean(settings.logoUrl && settings.logoUrl !== '/icon.svg')

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <Link className="footer-identity" to="/#home">
              <span aria-hidden="true" className="footer-mark">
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
              <span className="footer-brand-copy">
                <strong>{profile.fullName}</strong>
                <small>{profile.professionalTitle}</small>
              </span>
            </Link>
          </div>

          <nav aria-label="Footer navigation" className="footer-links">
            {primaryLinks.map((link) => (
              <Link key={link.to} to={link.to}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {new Date().getFullYear()} {profile.fullName}. All rights reserved.
          </p>
          <SocialLinks className="footer-social" />
        </div>
      </div>
    </footer>
  )
}
