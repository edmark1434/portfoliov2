import { usePortfolioData } from '@/context/portfolio-data'

export default function SocialLinks({ className = '' }: { className?: string }) {
  const { profile } = usePortfolioData()

  const links = [
    profile.githubUrl
      ? { label: 'GitHub', href: profile.githubUrl, external: true }
      : null,
    profile.linkedinUrl
      ? { label: 'LinkedIn', href: profile.linkedinUrl, external: true }
      : null,
    profile.email
      ? { label: 'Email', href: `mailto:${profile.email}`, external: false }
      : null,
    ...profile.otherLinks
      .filter((item) => item.label && item.url)
      .map((item) => ({ label: item.label, href: item.url, external: true })),
  ].filter(Boolean) as Array<{ label: string; href: string; external: boolean }>

  return (
    <nav aria-label="Social profiles" className={`social-links ${className}`.trim()}>
      {links.map((item, index) => (
        <span className="social-link-item" key={item.label}>
          <a
            href={item.href}
            rel={item.external ? 'noreferrer' : undefined}
            target={item.external ? '_blank' : undefined}
          >
            {item.label}
          </a>
          {index < links.length - 1 && <span aria-hidden="true">·</span>}
        </span>
      ))}
    </nav>
  )
}
