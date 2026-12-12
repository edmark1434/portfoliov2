import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import GlowCursor from '@/components/GlowCursor'
import AdminLayout from '@/components/admin/admin-layout'
import SiteFooter from '@/components/layout/site-footer'
import SiteHeader from '@/components/layout/site-header'
import PortfolioLoadingGate from '@/components/layout/portfolio-loading-screen'
import { PageTransition } from '@/components/ui/motion-primitives'
import SmoothScrollManager from '@/components/ui/smooth-scroll'
import { AdminStoreProvider } from '@/context/admin-store'
import { AdminToastProvider } from '@/context/admin-toast'
import {
  PortfolioDataProvider,
  usePortfolioData,
} from '@/context/portfolio-data'
import AboutPage from '@/pages/AboutPage'
import BlogDetailPage from '@/pages/BlogDetailPage'
import BlogPage from '@/pages/BlogPage'
import CertificatesPage from '@/pages/CertificatesPage'
import ContactPage from '@/pages/ContactPage'
import ExperiencePage from '@/pages/ExperiencePage'
import ExplorePage from '@/pages/ExplorePage'
import HomePage from '@/pages/HomePage'
import LabDetailPage from '@/pages/LabDetailPage'
import LabsPage from '@/pages/LabsPage'
import ProjectDetailPage from '@/pages/ProjectDetailPage'
import SkillsPage from '@/pages/SkillsPage'
import WorkPage from '@/pages/WorkPage'
import AdminAboutPage from '@/pages/admin/AdminAboutPage'
import AdminBlogEditorPage from '@/pages/admin/AdminBlogEditorPage'
import AdminBlogPage from '@/pages/admin/AdminBlogPage'
import AdminCertificateEditorPage from '@/pages/admin/AdminCertificateEditorPage'
import AdminCertificatesPage from '@/pages/admin/AdminCertificatesPage'
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage'
import AdminLogoLoopPage from '@/pages/admin/AdminLogoLoopPage'
import AdminEducationEditorPage from '@/pages/admin/AdminEducationEditorPage'
import AdminEducationPage from '@/pages/admin/AdminEducationPage'
import AdminExperienceEditorPage from '@/pages/admin/AdminExperienceEditorPage'
import AdminExperiencePage from '@/pages/admin/AdminExperiencePage'
import AdminLabEditorPage from '@/pages/admin/AdminLabEditorPage'
import AdminLabsPage from '@/pages/admin/AdminLabsPage'
import AdminMediaPage from '@/pages/admin/AdminMediaPage'
import AdminMessagesPage from '@/pages/admin/AdminMessagesPage'
import AdminProfilePage from '@/pages/admin/AdminProfilePage'
import AdminProjectEditorPage from '@/pages/admin/AdminProjectEditorPage'
import AdminProjectsPage from '@/pages/admin/AdminProjectsPage'
import AdminSectionPage from '@/pages/admin/AdminSectionPage'
import AdminSecurityPage from '@/pages/admin/AdminSecurityPage'
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage'
import AdminSkillEditorPage from '@/pages/admin/AdminSkillEditorPage'
import AdminSkillsPage from '@/pages/admin/AdminSkillsPage'

const pageTitles: Record<string, string> = {
  '/': 'Home',
  '/about': 'About',
  '/projects': 'Projects',
  '/skills': 'Skills',
  '/experience': 'Experience',
  '/labs': 'Labs',
  '/certificates': 'Certificates & Achievements',
  '/blog': 'Notes & Articles',
  '/work': 'Projects',
  '/explore': 'Explore',
  '/contact': 'Contact',
  '/admin': 'Admin Dashboard',
  '/admin/dashboard': 'Admin Dashboard',
  '/admin/overview': 'Website Overview — Admin',
  '/admin/projects': 'Projects — Admin',
  '/admin/experience': 'Experience — Admin',
  '/admin/education': 'Education — Admin',
  '/admin/skills': 'Skills — Admin',
  '/admin/labs': 'Labs — Admin',
  '/admin/blog': 'Blog — Admin',
  '/admin/certificates': 'Certificates — Admin',
  '/admin/about': 'About & Journey — Admin',
  '/admin/tech-logos': 'Logo Loop — Admin',
  '/admin/media': 'Media Library — Admin',
  '/admin/messages': 'Messages — Admin',
  '/admin/profile': 'Profile — Admin',
  '/admin/settings': 'Settings — Admin',
  '/admin/security': 'Security — Admin',
}

function getAdminPageTitle(pathname: string) {
  if (pathname === '/admin/projects/new') {
    return 'Add Project — Admin'
  }
  if (pathname.startsWith('/admin/projects/') && pathname.endsWith('/edit')) {
    return 'Edit Project — Admin'
  }
  if (pathname === '/admin/experience/new') {
    return 'Add Experience — Admin'
  }
  if (pathname.startsWith('/admin/experience/') && pathname.endsWith('/edit')) {
    return 'Edit Experience — Admin'
  }
  if (pathname === '/admin/education/new') {
    return 'Add Education — Admin'
  }
  if (pathname.startsWith('/admin/education/') && pathname.endsWith('/edit')) {
    return 'Edit Education — Admin'
  }
  if (pathname === '/admin/skills/new') {
    return 'Add Skill — Admin'
  }
  if (pathname.startsWith('/admin/skills/') && pathname.endsWith('/edit')) {
    return 'Edit Skill — Admin'
  }
  if (pathname === '/admin/labs/new') {
    return 'Add Lab — Admin'
  }
  if (pathname.startsWith('/admin/labs/') && pathname.endsWith('/edit')) {
    return 'Edit Lab — Admin'
  }
  if (pathname === '/admin/blog/new') {
    return 'Create Article — Admin'
  }
  if (pathname.startsWith('/admin/blog/') && pathname.endsWith('/edit')) {
    return 'Article Editor — Admin'
  }
  if (pathname === '/admin/certificates/new') {
    return 'Add Certificate — Admin'
  }
  if (pathname.startsWith('/admin/certificates/') && pathname.endsWith('/edit')) {
    return 'Edit Certificate — Admin'
  }
  return pageTitles[pathname] ?? 'Page not found'
}

function AdminRouteEffects() {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = `${getAdminPageTitle(pathname)} — Admin`
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  return null
}

function PublicRouteEffects() {
  const { pathname, hash } = useLocation()
  const { profile, settings, getProjectBySlug, getLabBySlug, getArticleBySlug } =
    usePortfolioData()

  useEffect(() => {
    if (!settings.faviconUrl) return
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.href = settings.faviconUrl
  }, [settings.faviconUrl])

  useEffect(() => {
    let title = pageTitles[pathname] ?? 'Page not found'
    if (pathname.startsWith('/projects/')) {
      const slug = pathname.slice('/projects/'.length)
      const project = getProjectBySlug(slug)
      title = project ? project.title : 'Project not found'
    } else if (pathname.startsWith('/labs/')) {
      const slug = pathname.slice('/labs/'.length)
      const lab = getLabBySlug(slug)
      title = lab ? lab.title : 'Lab not found'
    } else if (pathname.startsWith('/blog/')) {
      const slug = pathname.slice('/blog/'.length)
      const article = getArticleBySlug(slug)
      title = article ? article.title : 'Article not found'
    }

    document.title = `${title} — ${profile.firstName}`

    if (hash) {
      const targetId = decodeURIComponent(hash.slice(1))
      requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        })
      })
      return
    }

    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [
    getArticleBySlug,
    getLabBySlug,
    getProjectBySlug,
    hash,
    pathname,
    profile.firstName,
  ])

  return null
}

function NotFoundPage() {
  return (
    <main className="page-wrap page-hero">
      <p className="eyebrow">404 · Page not found</p>
      <h1 className="page-heading">That page isn’t here.</h1>
      <Link className="button" to="/">
        Back to the portfolio
      </Link>
    </main>
  )
}

function AppRoutes() {
  const { pathname } = useLocation()
  const shouldReduceMotion = useReducedMotion()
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

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/')

  if (isAdminRoute) {
    return (
      <AdminStoreProvider>
        <AdminToastProvider>
          <AdminRouteEffects />
          <AdminLayout>
            <Routes>
              <Route element={<Navigate replace to="/admin/dashboard" />} path="/admin" />
              <Route element={<AdminDashboardPage />} path="/admin/dashboard" />
              <Route element={<AdminSectionPage section="overview" />} path="/admin/overview" />
              <Route element={<AdminProjectsPage />} path="/admin/projects" />
              <Route element={<AdminProjectEditorPage />} path="/admin/projects/new" />
              <Route element={<AdminProjectEditorPage />} path="/admin/projects/:id/edit" />
              <Route element={<AdminExperiencePage />} path="/admin/experience" />
              <Route element={<AdminExperienceEditorPage />} path="/admin/experience/new" />
              <Route element={<AdminExperienceEditorPage />} path="/admin/experience/:id/edit" />
              <Route element={<AdminEducationPage />} path="/admin/education" />
              <Route element={<AdminEducationEditorPage />} path="/admin/education/new" />
              <Route element={<AdminEducationEditorPage />} path="/admin/education/:id/edit" />
              <Route element={<AdminSkillsPage />} path="/admin/skills" />
              <Route element={<AdminSkillEditorPage />} path="/admin/skills/new" />
              <Route element={<AdminSkillEditorPage />} path="/admin/skills/:id/edit" />
              <Route element={<AdminLabsPage />} path="/admin/labs" />
              <Route element={<AdminLabEditorPage />} path="/admin/labs/new" />
              <Route element={<AdminLabEditorPage />} path="/admin/labs/:id/edit" />
              <Route element={<AdminBlogPage />} path="/admin/blog" />
              <Route element={<AdminBlogEditorPage />} path="/admin/blog/new" />
              <Route element={<AdminBlogEditorPage />} path="/admin/blog/:id/edit" />
              <Route element={<AdminCertificatesPage />} path="/admin/certificates" />
              <Route element={<AdminCertificateEditorPage />} path="/admin/certificates/new" />
              <Route element={<AdminCertificateEditorPage />} path="/admin/certificates/:id/edit" />
              <Route element={<AdminAboutPage />} path="/admin/about" />
              <Route element={<AdminLogoLoopPage />} path="/admin/tech-logos" />
              <Route element={<AdminMediaPage />} path="/admin/media" />
              <Route element={<AdminMessagesPage />} path="/admin/messages" />
              <Route element={<AdminProfilePage />} path="/admin/profile" />
              <Route element={<AdminSettingsPage />} path="/admin/settings" />
              <Route element={<AdminSecurityPage />} path="/admin/security" />
              <Route element={<Navigate replace to="/admin/dashboard" />} path="/admin/*" />
            </Routes>
          </AdminLayout>
        </AdminToastProvider>
      </AdminStoreProvider>
    )
  }

  return (
    <PortfolioDataProvider>
      <PublicRouteEffects />
      <SmoothScrollManager enabled={!isAdminRoute} />
      <GlowCursor
        clickBurst
        color="#B38B6D"
        enabled={!shouldReduceMotion}
        glow={1.2}
        intensity={1.3}
        linger={1.4}
        quality="medium"
        secondaryColor={isDark ? '#FFFFFF' : '#808080'}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 60,
          pointerEvents: 'none',
        }}
        theme={isDark ? 'dark' : 'light'}
        trailWidth={3}
      />
      <PortfolioLoadingGate>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <SiteHeader />
        <div className="site-content" id="main-content" tabIndex={-1}>
          <PageTransition routeKey={pathname}>
            <Routes>
              <Route element={<HomePage />} path="/" />
              <Route element={<AboutPage />} path="/about" />
              <Route element={<WorkPage />} path="/projects" />
              <Route element={<ProjectDetailPage />} path="/projects/:slug" />
              <Route element={<SkillsPage />} path="/skills" />
              <Route element={<ExperiencePage />} path="/experience" />
              <Route element={<CertificatesPage />} path="/certificates" />
              <Route element={<LabsPage />} path="/labs" />
              <Route element={<LabDetailPage />} path="/labs/:slug" />
              <Route element={<BlogPage />} path="/blog" />
              <Route element={<BlogDetailPage />} path="/blog/:slug" />
              <Route element={<WorkPage />} path="/work" />
              <Route element={<ExplorePage />} path="/explore" />
              <Route element={<ContactPage />} path="/contact" />
              <Route element={<NotFoundPage />} path="*" />
            </Routes>
          </PageTransition>
        </div>
        <SiteFooter />
      </PortfolioLoadingGate>
    </PortfolioDataProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
