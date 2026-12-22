import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './admin/AdminLayout'
import { AdminLoginPage } from './admin/AdminLoginPage'
import { AdminOverviewPage } from './admin/pages/AdminOverviewPage'
import {
  BrandsManagerPage,
  FaqsManagerPage,
  TestimonialsManagerPage,
} from './admin/pages/BrandsTestimonialsFaqPages'
import { EnquiriesPage } from './admin/pages/EnquiriesPage'
import { MediaLibraryPage } from './admin/pages/MediaLibraryPage'
import { NavigationManagerPage } from './admin/pages/NavigationManagerPage'
import { PortfolioManagerPage } from './admin/pages/PortfolioManagerPage'
import { SectionsManagerPage } from './admin/pages/SectionsManagerPage'
import { GlobalThemePage, SeoSettingsPage } from './admin/pages/SeoAndThemePages'
import { ServicesManagerPage } from './admin/pages/ServicesManagerPage'
import { VisualEditorPage } from './admin/pages/VisualEditorPage'
import { CreativeFooter } from './components/footer/CreativeFooter'
import type { FooterConfig } from './config/sections/footer.config'
import { Header } from './components/layout/Header'
import { renderDynamicSection } from './config/sectionRegistry'
import { CmsProvider } from './context/CmsContext'
import { useCms } from './hooks/useCms'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import type { CmsWorkspaceState } from './services/cmsDefaults'

const local =
  import.meta.env.DEV && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const legacyFooterEditor =
  local && new URLSearchParams(location.search).has('footer-editor')
const FooterEditor = import.meta.env.DEV
  ? lazy(() => import('./components/footer/FooterEditor'))
  : null

export default function App() {
  if (legacyFooterEditor && FooterEditor) {
    return (
      <Suspense fallback={null}>
        <FooterEditor />
      </Suspense>
    )
  }

  return (
    <CmsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="editor" element={<VisualEditorPage />} />
            <Route path="sections" element={<SectionsManagerPage />} />
            <Route path="navigation" element={<NavigationManagerPage />} />
            <Route path="enquiries" element={<EnquiriesPage />} />
            <Route path="portfolio" element={<PortfolioManagerPage />} />
            <Route path="services" element={<ServicesManagerPage />} />
            <Route path="brands" element={<BrandsManagerPage />} />
            <Route path="testimonials" element={<TestimonialsManagerPage />} />
            <Route path="faqs" element={<FaqsManagerPage />} />
            <Route path="media" element={<MediaLibraryPage />} />
            <Route path="seo" element={<SeoSettingsPage />} />
            <Route path="theme" element={<GlobalThemePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </CmsProvider>
  )
}

function Homepage() {
  const { workspace, published, isDraftPreviewMode, setDraftPreviewMode } = useCms()
  const params = new URLSearchParams(location.search)
  const isDraftParam = params.get('preview') === 'draft'
  const isEditorEmbed = params.get('embed') === 'editor'

  const [syncedWorkspace, setSyncedWorkspace] = useState<CmsWorkspaceState | null>(null)
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null)

  useEffect(() => {
    setDraftPreviewMode(isDraftParam || isEditorEmbed)
    return () => setDraftPreviewMode(false)
  }, [isDraftParam, isEditorEmbed, setDraftPreviewMode])

  useEffect(() => {
    if (!isEditorEmbed) return
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== location.origin) return
      if (event.data?.type === 'ics-editor-sync') {
        if (event.data.workspace) {
          setSyncedWorkspace(event.data.workspace as CmsWorkspaceState)
        }
        if (event.data.selectedSectionId !== undefined) {
          setSelectedSectionId(String(event.data.selectedSectionId))
        }
        if (event.data.focusSectionKey) {
          const target =
            event.data.focusSectionKey === 'footer'
              ? document.querySelector('footer')
              : document.getElementById(String(event.data.focusSectionKey))
          target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }
    }
    window.addEventListener('message', onMessage)
    window.parent.postMessage({ type: 'ics-preview-ready' }, location.origin)
    return () => window.removeEventListener('message', onMessage)
  }, [isEditorEmbed])

  useSmoothScroll()

  const activeSource = isEditorEmbed
    ? syncedWorkspace ?? workspace
    : isDraftPreviewMode
      ? workspace
      : null

  const activeSections = activeSource
    ? activeSource.sections
    : published.snapshot.sections
  const activeMenu = activeSource
    ? activeSource.headerMenu
    : published.snapshot.headerMenu
  const activeTheme = activeSource ? activeSource.theme : published.snapshot.theme
  const activeFooter: FooterConfig = activeSource
    ? activeSource.footerConfig
    : published.footerConfig

  const orderedSections = [...activeSections].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  )

  return (
    <>
      <Header menu={activeMenu} theme={activeTheme} />
      <main id="main">
        {orderedSections.map((section) => {
          const rendered = renderDynamicSection(section)
          if (!rendered) return null
          if (!isEditorEmbed) return rendered
          const isSelected = selectedSectionId === section.id
          return (
            <div
              key={section.id}
              onClickCapture={() => {
                window.parent.postMessage(
                  { type: 'ics-preview-select', sectionId: section.id },
                  location.origin,
                )
              }}
              style={
                isSelected
                  ? {
                      outline: '2px solid #DAFF55',
                      outlineOffset: '-2px',
                      position: 'relative',
                    }
                  : undefined
              }
            >
              {rendered}
            </div>
          )
        })}
      </main>
      <div
        onClickCapture={
          isEditorEmbed
            ? () =>
                window.parent.postMessage(
                  { type: 'ics-preview-select', sectionId: 'footer' },
                  location.origin,
                )
            : undefined
        }
        style={
          isEditorEmbed && selectedSectionId === 'footer'
            ? { outline: '2px solid #DAFF55', outlineOffset: '-2px' }
            : undefined
        }
      >
        <CreativeFooter config={activeFooter} />
      </div>
    </>
  )
}
