import { useEffect, useMemo, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import LogoLoop, { type LogoItem } from '@/components/LogoLoop'
import { usePortfolioData } from '@/context/portfolio-data'

function useIsDarkTheme() {
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.dataset.theme === 'dark',
  )

  useEffect(() => {
    const root = document.documentElement
    const observer = new MutationObserver(() => {
      setIsDark(root.dataset.theme === 'dark')
    })
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  return isDark
}

const TECH_STACK: Array<{
  title: string
  hoverColor: string
  svg: React.ReactNode
}> = [
  {
    title: 'React',
    hoverColor: '#61DAFB',
    svg: (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="12" fill="currentColor" r="2.1" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="currentColor" strokeWidth="1.5" />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          stroke="currentColor"
          strokeWidth="1.5"
          transform="rotate(60 12 12)"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          stroke="currentColor"
          strokeWidth="1.5"
          transform="rotate(120 12 12)"
        />
      </svg>
    ),
  },
  {
    title: 'TypeScript',
    hoverColor: '#3178C6',
    svg: (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <rect height="18" rx="2" stroke="currentColor" strokeWidth="1.6" width="18" x="3" y="3" />
        <path
          d="M7.5 11H12.5M10 11V17.5M14.5 16.5C15 17.1 15.8 17.5 16.6 17.5C17.7 17.5 18.4 16.9 18.4 16C18.4 15.1 17.8 14.7 16.6 14.3L16 14.1C15 13.8 14.6 13.3 14.6 12.6C14.6 11.7 15.3 11 16.4 11C17.2 11 17.8 11.3 18.2 11.8"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
      </svg>
    ),
  },
  {
    title: 'Supabase',
    hoverColor: '#3ECF8E',
    svg: (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <path
          d="M13.2 20.5C12.7 21.1 11.7 20.8 11.7 20V13.5H5.2C4.4 13.5 3.9 12.6 4.4 11.9L10.8 3.5C11.3 2.9 12.3 3.2 12.3 4V10.5H18.8C19.6 10.5 20.1 11.4 19.6 12.1L13.2 20.5Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
      </svg>
    ),
  },
  {
    title: 'Tailwind CSS',
    hoverColor: '#38BDF8',
    svg: (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <path
          d="M6.5 10.5C7.3 7.8 9.1 6.5 11.8 6.5C14.8 6.5 15.6 8.8 17.5 9.2C18.8 9.5 19.9 9 20.8 7.8C20 10.5 18.2 11.8 15.5 11.8C12.5 11.8 11.7 9.5 9.8 9.1C8.5 8.8 7.4 9.3 6.5 10.5ZM3.2 15.8C4 13.1 5.8 11.8 8.5 11.8C11.5 11.8 12.3 14.1 14.2 14.5C15.5 14.8 16.6 14.3 17.5 13.1C16.7 15.8 14.9 17.1 12.2 17.1C9.2 17.1 8.4 14.8 6.5 14.4C5.2 14.1 4.1 14.6 3.2 15.8Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
  {
    title: 'Node.js',
    hoverColor: '#5FA04E',
    svg: (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <path
          d="M12 2.5L20 7.1V16.9L12 21.5L4 16.9V7.1L12 2.5Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
        <path
          d="M9 15V9L15 15V9"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
      </svg>
    ),
  },
  {
    title: 'PostgreSQL',
    hoverColor: '#336791',
    svg: (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <ellipse cx="12" cy="6.5" rx="7" ry="3" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M5 6.5V17.5C5 19.2 8.1 20.5 12 20.5C15.9 20.5 19 19.2 19 17.5V6.5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M5 12C5 13.7 8.1 15 12 15C15.9 15 19 13.7 19 12"
          stroke="currentColor"
          strokeWidth="1.6"
        />
      </svg>
    ),
  },
  {
    title: 'Docker',
    hoverColor: '#2496ED',
    svg: (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <path
          d="M4 13H19.5C19.5 16.6 16.6 19 12.2 19C7.6 19 4 16.5 4 13Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
        <path
          d="M7 13V10H10V13M10 13V10H13V13M13 13V10H16V13M10 10V7H13V10"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
  {
    title: 'Linux',
    hoverColor: '#E95420',
    svg: (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <rect height="16" rx="2" stroke="currentColor" strokeWidth="1.6" width="18" x="3" y="4" />
        <path
          d="M7.5 9.5L10.5 12L7.5 14.5M12.5 14.5H16.5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
      </svg>
    ),
  },
  {
    title: 'Git',
    hoverColor: '#F05032',
    svg: (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <circle cx="7" cy="6" r="2.2" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="17" cy="6" r="2.2" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="7" cy="18" r="2.2" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M7 8.2V15.8M17 8.2C17 11.2 14.5 12 7 12"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.6"
        />
      </svg>
    ),
  },
]

const BUILTIN_ICON_MAP = new Map(
  TECH_STACK.map((item) => [item.title.toLowerCase(), item.svg]),
)

export default function TechLogoLoop({
  variant = 'default',
}: {
  variant?: 'default' | 'bento'
}) {
  const { settings } = usePortfolioData()
  const shouldReduceMotion = useReducedMotion()
  const isDark = useIsDarkTheme()

  const activeLogos = useMemo(() => {
    const visible = [...(settings.techLogos || [])]
      .filter((item) => item.visible && item.name.trim())
      .sort((a, b) => a.displayOrder - b.displayOrder)

    return visible.map((item) => {
      const builtinSvg = BUILTIN_ICON_MAP.get(item.name.toLowerCase())
      return {
        id: item.id,
        title: item.name,
        hoverColor: item.hoverColor || '#B38B6D',
        icon: item.imageUrl ? (
          <img
            alt=""
            aria-hidden="true"
            className="tech-logo-img"
            decoding="async"
            loading="lazy"
            src={item.imageUrl}
          />
        ) : (
          builtinSvg || (
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
              <rect height="16" rx="2" stroke="currentColor" strokeWidth="1.6" width="16" x="4" y="4" />
              <circle cx="12" cy="12" fill="currentColor" r="2.5" />
            </svg>
          )
        ),
      }
    })
  }, [settings.techLogos])

  const logoItems = useMemo<LogoItem[]>(
    () =>
      activeLogos.map((item) => ({
        title: item.title,
        ariaLabel: item.title,
        hoverColor: item.hoverColor,
        node: (
          <span className="tech-logo-item">
            <span className="tech-logo-icon">{item.icon}</span>
            <span className="tech-logo-name">{item.title}</span>
          </span>
        ),
      })),
    [activeLogos],
  )

  if (activeLogos.length === 0) return null

  if (variant === 'bento') {
    const fadeColor = isDark ? '#18223C' : '#FFFFFF'
    return shouldReduceMotion ? (
      <ul className="bento-driver-static-list">
        {activeLogos.map((item) => (
          <li
            className="bento-driver-static-item"
            key={item.id}
            style={{ '--logo-hover-color': item.hoverColor } as React.CSSProperties}
          >
            <span className="tech-logo-icon">{item.icon}</span>
            <span className="tech-logo-name">{item.title}</span>
          </li>
        ))}
      </ul>
    ) : (
      <div className="bento-driver-marquee">
        <LogoLoop
          ariaLabel="Core technologies"
          direction="left"
          fadeOut
          fadeOutColor={fadeColor}
          fadeOutWidth={40}
          gap={28}
          logoHeight={20}
          logos={logoItems}
          muted={0.78}
          pauseOnHover
          scaleOnHover
          speed={32}
        />
      </div>
    )
  }

  return (
    <section
      aria-label="Technologies and tools"
      className="tech-loop-section"
    >
      <div className="swiss-container tech-loop-inner">
        <span className="mono-label tech-loop-eyebrow">Tech Stack</span>

        {shouldReduceMotion ? (
          <ul className="tech-loop-static-list">
            {activeLogos.map((item) => (
              <li
                className="tech-loop-static-item"
                key={item.id}
                style={{ '--logo-hover-color': item.hoverColor } as React.CSSProperties}
              >
                <span className="tech-logo-icon">{item.icon}</span>
                <span className="tech-logo-name">{item.title}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="tech-loop-marquee">
            <LogoLoop
              ariaLabel="Core technologies"
              direction="left"
              fadeOut
              fadeOutColor={isDark ? '#0A0A0A' : '#FFFFFF'}
              fadeOutWidth={64}
              gap={44}
              logoHeight={28}
              logos={logoItems}
              muted={0.48}
              pauseOnHover
              scaleOnHover
              speed={38}
            />
          </div>
        )}
      </div>
    </section>
  )
}
