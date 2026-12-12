'use client'

import { useEffect, useState, type PropsWithChildren } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { usePortfolioData } from '@/context/portfolio-data'

const MIN_DISPLAY_MS = 550
const COMPLETE_HOLD_MS = 240

export default function PortfolioLoadingGate({ children }: PropsWithChildren) {
  const { status, error, retry, settings, profile } = usePortfolioData()
  const shouldReduceMotion = useReducedMotion()

  const [minTimeElapsed, setMinTimeElapsed] = useState(false)
  const [revealed, setRevealed] = useState(false)

  const effectiveMinTimeElapsed = Boolean(shouldReduceMotion) || minTimeElapsed
  const completing = status === 'ready' && effectiveMinTimeElapsed

  useEffect(() => {
    if (shouldReduceMotion) return
    const timer = window.setTimeout(() => {
      setMinTimeElapsed(true)
    }, MIN_DISPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [shouldReduceMotion])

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

  return (
    <>
      {isReadyToRenderPortfolio && (
        <motion.div
          animate={{ opacity: revealed ? 1 : 0 }}
          initial={{ opacity: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0.01 : 0.42,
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
                : { opacity: 0, scale: 1.015 }
            }
            initial={{ opacity: 1 }}
            key="portfolio-loading-screen"
            role="status"
            transition={{
              duration: shouldReduceMotion ? 0.12 : 0.42,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <div className="portfolio-loader-inner">
              <motion.div
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : completing
                      ? { opacity: 1, scale: 1.04 }
                      : { opacity: 1, scale: 1 }
                }
                className="portfolio-loader-logo-wrap"
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, scale: 0.9 }
                }
                transition={{
                  duration: 0.45,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {/* Animated orbital ring around existing portfolio logo */}
                {status !== 'error' && (
                  <svg
                    aria-hidden="true"
                    className={`portfolio-loader-ring${completing ? ' is-complete' : ''}`}
                    viewBox="0 0 96 96"
                  >
                    <circle
                      className="portfolio-loader-ring-track"
                      cx="48"
                      cy="48"
                      r="44"
                    />
                    <circle
                      className="portfolio-loader-ring-arc"
                      cx="48"
                      cy="48"
                      r="44"
                    />
                  </svg>
                )}

                <div className="portfolio-loader-emblem">
                  {hasCustomLogo ? (
                    <img
                      alt={profile.firstName || 'Portfolio logo'}
                      className="portfolio-loader-custom-img"
                      src={settings.logoUrl}
                    />
                  ) : (
                    /* Existing portfolio logo from /icon.svg */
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
                      <rect fill="#F8F6F2" height="64" rx="32" width="64" />
                      <circle
                        cx="32"
                        cy="32"
                        fill="none"
                        r="26"
                        stroke="#DED8D2"
                      />
                      <path
                        className="portfolio-loader-star"
                        d="m32 13 4.5 13.5L50 22l-4.5 13.5L59 40l-13.5 4.5L50 58l-13.5-4.5L32 67l-4.5-13.5L14 58l4.5-13.5L5 40l13.5-4.5L14 22l13.5 4.5L32 13Z"
                        fill="#70464E"
                        transform="translate(0 -8)"
                      />
                    </svg>
                  )}
                </div>
              </motion.div>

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
                <div className="portfolio-loader-progress-wrap">
                  <div className="portfolio-loader-track" aria-hidden="true">
                    <motion.div
                      animate={{
                        scaleX: completing ? 1 : 0.78,
                      }}
                      className="portfolio-loader-bar"
                      initial={{ scaleX: 0.08 }}
                      transition={{
                        duration: completing ? 0.22 : 1.6,
                        ease: completing
                          ? [0.16, 1, 0.3, 1]
                          : [0.22, 1, 0.36, 1],
                      }}
                    />
                  </div>
                  <span className="portfolio-loader-label">
                    {completing ? 'Ready' : 'Loading portfolio'}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
