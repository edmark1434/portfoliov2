import { useEffect, useMemo, useState } from 'react'
import LineSidebar from '@/components/LineSidebar'
import { scrollToSection } from '@/components/ui/smooth-scroll'

export interface SidebarSection {
  id: string
  label: string
}

const DEFAULT_SECTIONS: SidebarSection[] = [
  { id: 'home', label: 'Intro' },
  { id: 'highlights', label: 'Highlights' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'What I Do' },
  { id: 'experience', label: 'Experience' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
]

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

export default function LandingSidebar({
  sections = DEFAULT_SECTIONS,
}: {
  sections?: SidebarSection[]
}) {
  const isDark = useIsDarkTheme()
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? 'home')
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top) -
              Math.abs(b.boundingClientRect.top),
          )

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      {
        rootMargin: '-28% 0px -52% 0px',
        threshold: [0, 0.2, 0.5],
      },
    )

    for (const el of elements) {
      observer.observe(el)
    }

    return () => observer.disconnect()
  }, [sections])

  useEffect(() => {
    let rafId = 0

    const updateProgress = () => {
      rafId = 0
      const scrollTop = window.scrollY
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      const ratio =
        docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0
      setScrollProgress(ratio)
    }

    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(updateProgress)
    }

    updateProgress()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const items = useMemo(() => sections.map((s) => s.label), [sections])
  const activeIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === activeId),
  )

  return (
    <>
      {/* Desktop LineSidebar (always-visible numbered section labels + ruler ticks) */}
      <aside aria-label="Page sections" className="landing-line-sidebar">
        <LineSidebar
          accentColor="#B38B6D"
          defaultActive={activeIndex}
          falloff="smooth"
          fontSize={1.05}
          itemGap={20}
          items={items}
          markerColor={isDark ? '#4B5563' : '#9CA3AF'}
          markerLength={48}
          maxShift={24}
          onItemClick={(index) => {
            const target = sections[index]
            if (target) {
              setActiveId(target.id)
              scrollToSection(target.id)
            }
          }}
          proximityRadius={110}
          scaleTick
          showIndex
          showMarker
          textColor={isDark ? '#D1D5DB' : '#4B5563'}
          tickScale={0.5}
        />
      </aside>

      {/* Mobile / compact top scroll progress bar */}
      <div aria-hidden="true" className="landing-mobile-progress">
        <div
          className="landing-mobile-progress-bar"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>
    </>
  )
}
