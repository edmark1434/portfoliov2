'use client'

import { useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import LoaderShapeGridBackdrop from '@/components/layout/loader-shape-grid-backdrop'
import { usePortfolioData } from '@/context/portfolio-data'

const MIN_DISPLAY_MS = 480
const COMPLETE_HOLD_MS = 260

export default function PortfolioLoadingGate({ children }: PropsWithChildren) {
  const { status, error, retry, settings, profile } = usePortfolioData()
  const shouldReduceMotion = useReducedMotion()

  const [minTimeElapsed, setMinTimeElapsed] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)

  const effectiveMinTimeElapsed = Boolean(shouldReduceMotion) || minTimeElapsed
  const completing = status === 'ready' && effectiveMinTimeElapsed

  useEffect(() => {
    if (shouldReduceMotion) return
    const timer = window.setTimeout(() => {
      setMinTimeElapsed(true)
    }, MIN_DISPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [shouldReduceMotion])

  // Smooth asymptotic progress glide while loading, settling cleanly at 100 on ready
  useEffect(() => {
    if (status === 'error') return

    let rafId = 0
    const tick = () => {
      const target = completing ? 100 : 84
      const current = progressRef.current
      const speed = completing ? 0.24 : 0.065
      const next =
        Math.abs(target - current) < 0.35
          ? target
          : current + (target - current) * speed

      progressRef.current = next
      setProgress(Math.round(next))

      if (next < target) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [completing, status])

  useEffect(() => {
    if (!completing || revealed) return
    const holdMs = shouldReduceMotion ? 0 : COMPLETE_HOLD_MS
    const timer = window.setTimeout(() => {
      setRevealed(true)
    }, holdMs)
    return () => window.clearTimeout(timer)
  }, [completing, revealed, shouldReduceMotion])

  // Lock body scroll while the full-screen loading screen is visible
  useEffect(() => {
    if (revealed) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [revealed])

  const hasCustomLogo = Boolean(
    status === 'ready' && settings.logoUrl && settings.logoUrl !== '/icon.svg',
  )
  const isReadyToRenderPortfolio = status === 'ready'
  const showOverlay = !revealed
  const displayPercent = shouldReduceMotion
    ? completing
      ? 100
      : 60
    : progress
  const formattedPercent = `${String(displayPercent).padStart(2, '0')}%`

  return (
    <>
      {isReadyToRenderPortfolio && (
        <motion.div
          animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 12 }}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          transition={{
            duration: shouldReduceMotion ? 0.14 : 0.48,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {children}
        </motion.div>
      )}

      <AnimatePresence>
        {showOverlay && (
          <motion.div
            aria-busy={status === 'loading'}
            aria-live="polite"
            className="portfolio-loader-overlay"
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { y: '-100%', opacity: 0.92 }
            }
            initial={{ opacity: 1, y: 0 }}
            key="portfolio-loading-screen"
            role="status"
            transition={{
              duration: shouldReduceMotion ? 0.14 : 0.56,
              ease: [0.76, 0, 0.24, 1],
            }}
          >
            <LoaderShapeGridBackdrop />

            {/* Architectural Corner Registration Markers */}
            <span aria-hidden="true" className="portfolio-loader-corner portfolio-loader-corner--tl">
              SYS // 01
            </span>
            <span aria-hidden="true" className="portfolio-loader-corner portfolio-loader-corner--tr">
              PORTFOLIO
            </span>
            <span aria-hidden="true" className="portfolio-loader-corner portfolio-loader-corner--bl">
              <span className="portfolio-loader-status-dot" />
              {status === 'error'
                ? 'STATUS · ERROR'
                : completing
                  ? 'STATUS · READY'
                  : 'STATUS · SYNCING'}
            </span>
            <span aria-hidden="true" className="portfolio-loader-corner portfolio-loader-corner--br">
              {status === 'error' ? '--%' : formattedPercent}
            </span>

            <div className="portfolio-loader-stage">
              <motion.div
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : completing
                      ? { opacity: 1, scale: 1.02 }
                      : { opacity: 1, scale: 1 }
                }
                className="portfolio-loader-frame"
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, scale: 0.96 }
                }
                transition={{
                  duration: 0.4,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {/* Animated Architectural Border Trace */}
                {status !== 'error' && (
                  <svg
                    aria-hidden="true"
                    className="portfolio-loader-trace"
                    fill="none"
                    viewBox="0 0 110 110"
                  >
                    <motion.rect
                      animate={
                        shouldReduceMotion
                          ? { pathLength: 1 }
                          : { pathLength: completing ? 1 : 0.78 }
                      }
                      height="108"
                      initial={{ pathLength: 0.12 }}
                      stroke="var(--swiss-tan)"
                      strokeWidth="1.5"
                      transition={{
                        duration: completing ? 0.28 : 1.35,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      width="108"
                      x="1"
                      y="1"
                    />
                  </svg>
                )}

                <div className="portfolio-loader-emblem-box">
                  {hasCustomLogo ? (
                    <img
                      alt={profile.firstName || 'Portfolio logo'}
                      className="portfolio-loader-custom-img"
                      src={settings.logoUrl}
                    />
                  ) : (
                    <svg
                      aria-hidden="true"
                      className={`portfolio-loader-svg${
                        status === 'loading' && !shouldReduceMotion
                          ? ' is-animating'
                          : ''
                      }`}
                      viewBox="0 0 64 64"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect fill="var(--swiss-paper)" height="64" width="64" />
                      <path
                        className="portfolio-loader-star"
                        d="m32 13 4.5 13.5L50 22l-4.5 13.5L59 40l-13.5 4.5L50 58l-13.5-4.5L32 67l-4.5-13.5L14 58l4.5-13.5L5 40l13.5-4.5L14 22l13.5 4.5L32 13Z"
                        fill="var(--swiss-tan)"
                        transform="translate(0 -8)"
                      />
                    </svg>
                  )}
                </div>
              </motion.div>

              <div className="portfolio-loader-brand">
                <span className="portfolio-loader-name">
                  {profile.fullName || 'Portfolio'}
                </span>
                <span className="portfolio-loader-sub">
                  {profile.professionalTitle || 'Software · IT Support · Systems'}
                </span>
              </div>

              {status === 'error' ? (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className="portfolio-loader-error"
                  initial={{ opacity: 0, y: 8 }}
                  role="alert"
                  transition={{ duration: 0.25 }}
                >
                  <div className="portfolio-loader-error-head">
                    <AlertCircle aria-hidden="true" size={16} strokeWidth={2} />
                    <span>Unable to load portfolio</span>
                  </div>
                  <p className="portfolio-loader-error-msg">
                    {error || 'Could not fetch portfolio data from the server.'}
                  </p>
                  <button
                    className="button button--sm portfolio-loader-retry"
                    onClick={retry}
                    type="button"
                  >
                    <RefreshCw aria-hidden="true" size={14} strokeWidth={2} />
                    <span>Try Again</span>
                  </button>
                </motion.div>
              ) : (
                <div className="portfolio-loader-meter">
                  <div aria-hidden="true" className="portfolio-loader-track">
                    <div
                      className="portfolio-loader-bar"
                      style={{
                        transform: `scaleX(${displayPercent / 100})`,
                      }}
                    />
                  </div>
                  <div className="portfolio-loader-meta-row">
                    <span>
                      {completing
                        ? 'Workspace ready'
                        : displayPercent < 40
                          ? 'Initializing workspace'
                          : 'Loading projects & profile'}
                    </span>
                    <span className="portfolio-loader-counter">
                      {formattedPercent}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
