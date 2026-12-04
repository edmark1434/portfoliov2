'use client'

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'motion/react'
import { useRef, type PropsWithChildren } from 'react'

export const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export const MOTION_DURATION = {
  hover: 0.2,
  route: 0.24,
  reveal: 0.48,
  staggerItem: 0.44,
} as const

export function PageTransition({
  children,
  routeKey,
}: PropsWithChildren<{ routeKey: string }>) {
  return (
    <motion.div
      animate={{ opacity: 1 }}
      initial={{ opacity: 0 }}
      key={routeKey}
      transition={{ duration: MOTION_DURATION.route, ease: MOTION_EASE }}
    >
      {children}
    </motion.div>
  )
}

export function RevealSection({
  children,
  className,
  delay = 0,
}: PropsWithChildren<{ className?: string; delay?: number }>) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0 }}
        transition={{ duration: MOTION_DURATION.route, ease: MOTION_EASE }}
        viewport={{ once: true, amount: 0.08 }}
        whileInView={{ opacity: 1 }}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      transition={{
        duration: MOTION_DURATION.reveal,
        delay,
        ease: MOTION_EASE,
      }}
      viewport={{ once: true, amount: 0.08 }}
      whileInView={{ opacity: 1, y: 0 }}
    >
      {children}
    </motion.div>
  )
}

const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.04,
    },
  },
}

const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.staggerItem,
      ease: MOTION_EASE,
    },
  },
}

const reducedStaggerItemVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: MOTION_DURATION.route,
      ease: MOTION_EASE,
    },
  },
}

export function StaggerGroup({
  children,
  className,
  as = 'div',
}: PropsWithChildren<{ className?: string; as?: 'div' | 'ul' | 'ol' }>) {
  const MotionTag =
    as === 'ul' ? motion.ul : as === 'ol' ? motion.ol : motion.div

  return (
    <MotionTag
      className={className}
      initial="hidden"
      variants={staggerContainerVariants}
      viewport={{ once: true, amount: 0.08 }}
      whileInView="visible"
    >
      {children}
    </MotionTag>
  )
}

export function StaggerItem({
  children,
  className,
  as = 'div',
}: PropsWithChildren<{ className?: string; as?: 'div' | 'li' | 'article' }>) {
  const shouldReduceMotion = useReducedMotion()

  const MotionTag =
    as === 'li' ? motion.li : as === 'article' ? motion.article : motion.div

  return (
    <MotionTag
      className={className}
      variants={shouldReduceMotion ? reducedStaggerItemVariants : staggerItemVariants}
    >
      {children}
    </MotionTag>
  )
}

export function ParallaxLayer({
  children,
  className,
  offset = 20,
}: PropsWithChildren<{ className?: string; offset?: number }>) {
  const shouldReduceMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset])

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <div className={className} ref={ref}>
      <motion.div style={{ y, willChange: 'transform' }}>{children}</motion.div>
    </div>
  )
}
