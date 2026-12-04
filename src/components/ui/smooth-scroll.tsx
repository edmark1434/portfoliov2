'use client'

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import { useReducedMotion } from 'motion/react'

let activeLenis: Lenis | null = null

export function scrollToSection(target: string | HTMLElement, immediate = false) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const element =
    typeof target === 'string' ? document.getElementById(target) : target

  if (!element) return

  if (activeLenis && !prefersReduced) {
    activeLenis.scrollTo(element, {
      offset: -72,
      immediate,
      duration: 1.05,
    })
    return
  }

  element.scrollIntoView({
    behavior: immediate || prefersReduced ? 'auto' : 'smooth',
  })
}

export default function SmoothScrollManager({ enabled }: { enabled: boolean }) {
  const shouldReduceMotion = useReducedMotion()
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!enabled || shouldReduceMotion) {
      activeLenis?.destroy()
      activeLenis = null
      return
    }

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.1,
    })

    activeLenis = lenis

    return () => {
      lenis.destroy()
      if (activeLenis === lenis) {
        activeLenis = null
      }
    }
  }, [enabled, shouldReduceMotion])

  useEffect(() => {
    if (!enabled) return

    if (hash) {
      const targetId = decodeURIComponent(hash.slice(1))
      requestAnimationFrame(() => {
        scrollToSection(targetId)
      })
      return
    }

    if (activeLenis) {
      activeLenis.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [enabled, hash, pathname])

  return null
}
