import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Link } from 'react-router-dom'
import Lightfall from '@/components/Lightfall'
import StaticIdCard from '@/components/home/static-id-card'
import SocialLinks from '@/components/layout/social-links'
import {
  MOTION_DURATION,
  MOTION_EASE,
  ParallaxLayer,
} from '@/components/ui/motion-primitives'
import { usePortfolioData } from '@/context/portfolio-data'

const HeroLanyard = lazy(() => import('@/components/home/hero-lanyard'))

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

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false
  }
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true })
    return Boolean(gl)
  } catch {
    return false
  }
}

function evaluateLanyardCapability(): boolean {
  if (typeof window === 'undefined') return false
  const isDesktop = window.matchMedia('(min-width: 768px)').matches
  const cores = navigator.hardwareConcurrency ?? 8
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  const lowMemory =
    typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2
  const saveData = Boolean(nav.connection?.saveData)
  const lowPower = cores <= 2 || lowMemory || saveData

  return isDesktop && !lowPower && detectWebGLSupport()
}

function useCanRenderLanyard(shouldReduceMotion: boolean | null): boolean {
  const [deviceCapable, setDeviceCapable] = useState(evaluateLanyardCapability)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)')
    const onMediaChange = () => {
      setDeviceCapable(evaluateLanyardCapability())
    }
    mediaQuery.addEventListener('change', onMediaChange)
    return () => mediaQuery.removeEventListener('change', onMediaChange)
  }, [])

  return !shouldReduceMotion && deviceCapable
}

class LanyardErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

export default function HeroIntroduction() {
  const { profile, settings } = usePortfolioData()
  const shouldReduceMotion = useReducedMotion()
  const isDark = useIsDarkTheme()
  const canRenderLanyard = useCanRenderLanyard(shouldReduceMotion)
  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48])

  const copyMotion = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: MOTION_DURATION.reveal, ease: MOTION_EASE },
      }

  const visualMotion = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: {
          duration: MOTION_DURATION.reveal,
          delay: 0.08,
          ease: MOTION_EASE,
        },
      }

  const badgeHandle = `@${profile.firstName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'edmark'}`
  const badgeStatus = profile.availability ? 'Available' : 'Open'
  const lanyardPhotoUrl =
    settings.lanyardPhotoUrl === '/art/portrait-placeholder.svg'
      ? ''
      : settings.lanyardPhotoUrl
  const badgePhotoUrl = lanyardPhotoUrl || profile.photoUrl

  const staticCard = (
    <StaticIdCard
      handle={badgeHandle}
      name={profile.fullName}
      photoUrl={badgePhotoUrl}
      role={profile.professionalTitle}
      status={badgeStatus}
    />
  )

  return (
    <section
      aria-labelledby="hero-heading"
      className="hero-section"
      id="home"
      ref={heroRef}
    >
      <motion.div
        aria-hidden="true"
        className="hero-dot-bg"
        style={shouldReduceMotion ? undefined : { y: bgParallaxY }}
      >
        <Lightfall
          backgroundColor="transparent"
          colors={
            isDark
              ? ['#B38B6D', '#FFFFFF', '#808080']
              : ['#B38B6D', '#4B5563', '#808080']
          }
          density={0.7}
          glow={0.95}
          intro={!shouldReduceMotion}
          lightMode={!isDark}
          mouseInteraction={!shouldReduceMotion}
          opacity={isDark ? 0.55 : 0.45}
          paused={Boolean(shouldReduceMotion)}
          speed={0.5}
        />
      </motion.div>

      <div className="swiss-grid hero-grid">
        <motion.div className="hero-copy" id="about" {...copyMotion}>
          {settings.sectionVisibility.availabilityBadge && profile.availability && (
            <p className="availability-pill eyebrow">
              <span aria-hidden="true" className="status-dot" />
              {profile.availability}
            </p>
          )}

          <h1 id="hero-heading">
            <span className="hero-greeting">Hi, I’m {profile.firstName}.</span>
            <span className="hero-headline">
              {settings.heroTitle || profile.headline}
            </span>
          </h1>

          <p className="hero-description">
            {settings.heroDescription || profile.shortIntroduction}
          </p>

          <div className="hero-actions">
            <Link className="button" to="#projects">
              {settings.ctaText || 'View My Projects'} <span aria-hidden="true">↗</span>
            </Link>
            {profile.resumeFileUrl ? (
              <a
                className="button button--outline"
                download={profile.resumeFileName || true}
                href={profile.resumeFileUrl}
              >
                Download Resume
              </a>
            ) : (
              <button
                aria-describedby="resume-note"
                className="button button--outline"
                disabled
                title="Add a resume PDF in Admin Profile or public/resume.pdf to enable this download."
                type="button"
              >
                Download Resume
              </button>
            )}
          </div>

          <SocialLinks className="hero-socials" />
        </motion.div>

        <ParallaxLayer className="profile-visual hero-badge-column" offset={-18}>
          <motion.div className="hero-badge-inner" {...visualMotion}>
            {canRenderLanyard ? (
              <LanyardErrorBoundary fallback={staticCard}>
                <Suspense fallback={staticCard}>
                  <HeroLanyard
                    handle={badgeHandle}
                    isDark={isDark}
                    name={profile.fullName}
                    photoUrl={badgePhotoUrl}
                    role={profile.professionalTitle}
                    status={badgeStatus}
                  />
                </Suspense>
              </LanyardErrorBoundary>
            ) : (
              staticCard
            )}
          </motion.div>
        </ParallaxLayer>
      </div>
    </section>
  )
}
