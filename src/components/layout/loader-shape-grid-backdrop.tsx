'use client'

import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import ShapeGrid from '@/components/ShapeGrid'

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

export default function LoaderShapeGridBackdrop() {
  const isDark = useIsDarkTheme()
  const shouldReduceMotion = useReducedMotion()

  return (
    <div aria-hidden="true" className="portfolio-loader-shape-bg">
      <ShapeGrid
        cellSize={44}
        clickCascade={false}
        direction="diagonal"
        fade={0.9}
        fillOpacity={isDark ? 0.14 : 0.16}
        glow={0.32}
        hoverColor={isDark ? '#5C7CFA' : '#4A6CF2'}
        hoverFillColor={isDark ? '#5C7CFA' : '#4A6CF2'}
        intro={!shouldReduceMotion}
        lineColor={isDark ? '#253356' : '#D5E0FA'}
        lineWidth={1}
        opacity={isDark ? 0.85 : 0.9}
        paused={Boolean(shouldReduceMotion)}
        rainbow={false}
        shape="square"
        speed={0.45}
        twinkle={0.18}
      />
    </div>
  )
}
