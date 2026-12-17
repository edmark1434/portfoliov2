'use client'

import { useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { AlertCircle, Database, RefreshCw } from 'lucide-react'
import LoaderShapeGridBackdrop from '@/components/layout/loader-shape-grid-backdrop'
import { useAdminAuth } from '@/context/admin-auth'
import { useAdminStore } from '@/context/admin-store'

const MIN_DISPLAY_MS = 420
const COMPLETE_HOLD_MS = 240

export default function AdminLoadingGate({ children }: PropsWithChildren) {
  const { dbStatus, dbError, syncFromDatabase } = useAdminStore()
  const { user } = useAdminAuth()
  const shouldReduceMotion = useReducedMotion()

  const [minTimeElapsed, setMinTimeElapsed] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [allowOffline, setAllowOffline] = useState(false)
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)

  const effectiveMinTimeElapsed = Boolean(shouldReduceMotion) || minTimeElapsed
  const isDbReady = dbStatus === 'connected' || allowOffline
  const completing = isDbReady && effectiveMinTimeElapsed

  useEffect(() => {
    if (shouldReduceMotion) return
    const timer = window.setTimeout(() => {
      setMinTimeElapsed(true)
    }, MIN_DISPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [shouldReduceMotion])

  useEffect(() => {
    if (dbStatus === 'offline' && !allowOffline) return

    let rafId = 0
    const tick = () => {
      const target = completing ? 100 : 84
      const current = progressRef.current
      const speed = completing ? 0.25 : 0.07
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
  }, [allowOffline, completing, dbStatus])

  useEffect(() => {
    if (!completing || revealed) return
    const holdMs = shouldReduceMotion ? 0 : COMPLETE_HOLD_MS
    const timer = window.setTimeout(() => {
      setRevealed(true)
    }, holdMs)
    return () => window.clearTimeout(timer)
  }, [completing, revealed, shouldReduceMotion])

  useEffect(() => {
    if (revealed) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [revealed])

  const showOverlay = !revealed
  const isOfflineBlocked = dbStatus === 'offline' && !allowOffline
  const displayPercent = shouldReduceMotion
    ? completing
      ? 100
      : 65
    : progress
  const formattedPercent = `${String(displayPercent).padStart(2, '0')}%`

  return (
    <>
      {isDbReady && (
        <motion.div
          animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 12 }}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          transition={{
            duration: shouldReduceMotion ? 0.14 : 0.45,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {children}
        </motion.div>
      )}

      <AnimatePresence>
        {showOverlay && (
          <motion.div
            aria-busy={dbStatus === 'connecting'}
            aria-live="polite"
            className="portfolio-loader-overlay"
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { y: '-100%', opacity: 0.92 }
            }
            initial={{ opacity: 1, y: 0 }}
            key="admin-crm-loading-screen"
            role="status"
            transition={{
              duration: shouldReduceMotion ? 0.14 : 0.54,
              ease: [0.76, 0, 0.24, 1],
            }}
          >
            <LoaderShapeGridBackdrop />

            <span aria-hidden="true" className="portfolio-loader-corner portfolio-loader-corner--tl">
              CRM // DB
            </span>
            <span aria-hidden="true" className="portfolio-loader-corner portfolio-loader-corner--tr">
              ADMIN WORKSPACE
            </span>
            <span aria-hidden="true" className="portfolio-loader-corner portfolio-loader-corner--bl">
              <span className="portfolio-loader-status-dot" />
              {isOfflineBlocked
                ? 'DB · OFFLINE'
                : completing
                  ? 'DB · CONNECTED'
                  : 'DB · CONNECTING'}
            </span>
            <span aria-hidden="true" className="portfolio-loader-corner portfolio-loader-corner--br">
              {isOfflineBlocked ? '--%' : formattedPercent}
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
                  duration: 0.38,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {!isOfflineBlocked && (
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
                          : { pathLength: completing ? 1 : 0.8 }
                      }
                      height="108"
                      initial={{ pathLength: 0.12 }}
                      stroke="var(--swiss-tan)"
                      strokeWidth="1.5"
                      transition={{
                        duration: completing ? 0.26 : 1.25,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      width="108"
                      x="1"
                      y="1"
                    />
                  </svg>
                )}

                <div className="portfolio-loader-emblem-box">
                  <Database
                    aria-hidden="true"
                    size={26}
                    strokeWidth={1.6}
                    style={{ color: 'var(--swiss-tan)' }}
                  />
                </div>
              </motion.div>

              <div className="portfolio-loader-brand">
                <span className="portfolio-loader-name">Admin CRM</span>
                <span className="portfolio-loader-sub">
                  {user?.username
                    ? `Signed in as ${user.username}`
                    : 'PostgreSQL Workspace'}
                </span>
              </div>

              {isOfflineBlocked ? (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className="portfolio-loader-error"
                  initial={{ opacity: 0, y: 8 }}
                  role="alert"
                  transition={{ duration: 0.25 }}
                >
                  <div className="portfolio-loader-error-head">
                    <AlertCircle aria-hidden="true" size={16} strokeWidth={2} />
                    <span>Database connection unavailable</span>
                  </div>
                  <p className="portfolio-loader-error-msg">
                    {dbError || 'Could not reach the PostgreSQL API for admin bootstrap.'}
                  </p>
                  <div className="admin-loader-actions">
                    <button
                      className="button button--sm portfolio-loader-retry"
                      onClick={() => void syncFromDatabase()}
                      type="button"
                    >
                      <RefreshCw aria-hidden="true" size={14} strokeWidth={2} />
                      <span>Retry Database Connection</span>
                    </button>
                    <button
                      className="button button--sm button--outline portfolio-loader-retry"
                      onClick={() => setAllowOffline(true)}
                      type="button"
                    >
                      <span>Continue in Local Mode</span>
                    </button>
                  </div>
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
                        ? 'Database ready'
                        : displayPercent < 40
                          ? 'Verifying admin session'
                          : 'Connecting to PostgreSQL'}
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
