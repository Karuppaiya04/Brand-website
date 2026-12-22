import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { ArrowUpRight, Play } from 'lucide-react'
import { gsap } from '../../animation/studio'
import { useStudioMotion } from '../../hooks/useStudioMotion'
import { Container } from '../layout/Layout'
import { Button } from '../ui/Button'
import { AllWorkModal, ProjectDetailModal } from '../ui/ProjectModal'
import { VideoModal } from '../ui/VideoModal'
import {
  resolveDesignColors,
  sanitizeSelectedWorkConfig,
} from '../../config/sections/selectedWork.config'
import type { PortfolioItemConfig, SelectedWorkSectionConfig } from '../../types/cms'
import { selectedWorkMotion } from './selectedWorkMotion'
import './SelectedWork.css'

export interface SelectedWorkProps {
  config?: Partial<SelectedWorkSectionConfig>
}

interface ProjectCardProps {
  project: PortfolioItemConfig
  categoryLabel: string
  isMobileViewport: boolean
  hoverVideoEnabled: boolean
  isHoveredPreview: boolean
  onHoverChange: (projectId: string | null) => void
  onOpenProject: (project: PortfolioItemConfig, triggerEl: HTMLElement | null) => void
  onOpenVideo: (project: PortfolioItemConfig, triggerEl: HTMLElement | null) => void
}

function ProjectCard({
  project,
  categoryLabel,
  isMobileViewport,
  hoverVideoEnabled,
  isHoveredPreview,
  onHoverChange,
  onOpenProject,
  onOpenVideo,
}: ProjectCardProps) {
  const cardRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const previewVideoRef = useRef<HTMLVideoElement>(null)

  const isVideo = project.mediaType === 'video' && Boolean(project.video?.url)
  const isPortrait =
    project.mediaAspectRatio === '9/16' || project.mediaAspectRatio === '4/5'

  const desktopPoster =
    isVideo && project.videoThumbnail ? project.videoThumbnail : project.coverImage
  const activePoster =
    isMobileViewport && project.mobileCoverImage ? project.mobileCoverImage : desktopPoster

  useEffect(() => {
    if (!isVideo || !hoverVideoEnabled) return
    const card = cardRef.current
    if (!card) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting && isHoveredPreview) {
          onHoverChange(null)
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(card)
    return () => observer.disconnect()
  }, [isVideo, hoverVideoEnabled, isHoveredPreview, onHoverChange])

  useEffect(() => {
    const vid = previewVideoRef.current
    if (!vid) return
    if (isHoveredPreview) {
      void vid.play().catch(() => {})
    } else {
      vid.pause()
      vid.currentTime = 0
    }
  }, [isHoveredPreview])

  const handleAction = () => {
    if (isVideo) {
      onHoverChange(null)
      onOpenVideo(project, triggerRef.current)
    } else {
      onOpenProject(project, triggerRef.current)
    }
  }

  return (
    <article
      ref={cardRef}
      className="sw-card"
      data-category={project.categorySlug}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse' || !isVideo || !hoverVideoEnabled) return
        onHoverChange(project.id)
      }}
      onPointerLeave={() => {
        if (isHoveredPreview) onHoverChange(null)
      }}
    >
      <div className="sw-media-frame">
        <div className="sw-media-top-badges">
          <span className="sw-cat-pill">{categoryLabel}</span>
          {project.isPlaceholder && <span className="sw-sample-pill">Sample</span>}
        </div>

        <div className="sw-media-reveal">
          {isPortrait ? (
            <div className="sw-media-stage-inner">
              <img className="sw-media-backdrop" src={activePoster.url} alt="" aria-hidden="true" />
              <div className="sw-media-portrait">
                <div
                  className="sw-media-portrait-box"
                  data-ratio={project.mediaAspectRatio === '4/5' ? '4/5' : '9/16'}
                >
                  <img
                    src={activePoster.url}
                    alt={activePoster.alt || project.title}
                    width={activePoster.width}
                    height={activePoster.height}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                  />
                  {isVideo && hoverVideoEnabled && isHoveredPreview && project.video && (
                    <video
                      ref={previewVideoRef}
                      className="sw-preview-video"
                      src={project.video.url}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              <img
                className="sw-media-cover"
                src={activePoster.url}
                alt={activePoster.alt || project.title}
                width={activePoster.width}
                height={activePoster.height}
                loading="eager"
                decoding="async"
                draggable={false}
              />
              {isVideo && hoverVideoEnabled && isHoveredPreview && project.video && (
                <video
                  ref={previewVideoRef}
                  className="sw-preview-video"
                  src={project.video.url}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-hidden="true"
                />
              )}
            </>
          )}
        </div>

        {isVideo && (
          <span className="sw-video-play-overlay" aria-hidden="true">
            <Play size={16} fill="currentColor" />
          </span>
        )}
      </div>

      <div className="sw-card-body">
        {!project.isPlaceholder && <p className="sw-card-meta">{project.clientName}</p>}
        <h3 className="sw-card-title">{project.title}</h3>

        <div className="sw-card-footer">
          <span className="sw-deliverable-hint">
            {project.deliverables[0]}
          </span>
          <button
            ref={triggerRef}
            type="button"
            className="sw-card-cta"
            data-kind={isVideo ? 'video' : 'image'}
            aria-haspopup="dialog"
            onClick={handleAction}
          >
            <span>{isVideo ? 'Play Video' : 'View Project'}</span>
            <span className="sw-card-cta-circle" aria-hidden="true">
              {isVideo ? (
                <Play size={14} fill="currentColor" />
              ) : (
                <ArrowUpRight size={15} />
              )}
            </span>
          </button>
        </div>
      </div>
    </article>
  )
}

export function SelectedWork({ config: rawConfig }: SelectedWorkProps) {
  const config = useMemo(() => sanitizeSelectedWorkConfig(rawConfig), [rawConfig])
  const motionSetup = useCallback(
    (root: HTMLElement, compact: boolean) => {
      if (!config.animation.enabled || (compact && !config.animation.mobileEnabled)) return
      return selectedWorkMotion(root, compact)
    },
    [config.animation.enabled, config.animation.mobileEnabled],
  )
  const sectionRef = useStudioMotion<HTMLElement>(motionSetup)

  const carouselRef = useRef<HTMLDivElement>(null)
  const returnFocusElRef = useRef<HTMLElement | null>(null)
  const hasMountedFilterRef = useRef(false)
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startScroll: 0,
  })

  const visibleCategories = useMemo(
    () =>
      config.content.categories
        .filter((c) => c.visible)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [config.content.categories],
  )

  const visibleProjects = useMemo(
    () =>
      config.content.projects
        .filter((p) => p.visible)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [config.content.projects],
  )

  const [activeCategory, setActiveCategory] = useState<string>(
    visibleCategories[0]?.slug ?? 'all',
  )
  const [hoveredVideoId, setHoveredVideoId] = useState<string | null>(null)
  const [activeVideoProject, setActiveVideoProject] = useState<PortfolioItemConfig | null>(null)
  const [activeDetailProject, setActiveDetailProject] = useState<PortfolioItemConfig | null>(null)
  const [showAllWork, setShowAllWork] = useState(false)
  const [dragging, setDragging] = useState(false)

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 47.999rem)').matches
      : false,
  )

  useEffect(() => {
    const motionQ = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobileQ = window.matchMedia('(max-width: 47.999rem)')
    const sync = () => {
      setReducedMotion(motionQ.matches)
      setIsMobileViewport(mobileQ.matches)
    }
    sync()
    motionQ.addEventListener('change', sync)
    mobileQ.addEventListener('change', sync)
    return () => {
      motionQ.removeEventListener('change', sync)
      mobileQ.removeEventListener('change', sync)
    }
  }, [])

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return visibleProjects
    return visibleProjects.filter((p) => p.categorySlug === activeCategory)
  }, [activeCategory, visibleProjects])

  // Smooth GSAP filter transition & carousel scroll reset on category change
  useEffect(() => {
    const track = carouselRef.current
    if (track) {
      track.scrollTo({ left: 0, behavior: 'auto' })
    }

    if (!hasMountedFilterRef.current) {
      hasMountedFilterRef.current = true
      return
    }
    if (reducedMotion || !config.animation.enabled || !track) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.sw-card',
        { opacity: 0, y: 18, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      )
    }, track)

    return () => ctx.revert()
  }, [activeCategory, reducedMotion, config.animation.enabled])

  const selectCategory = (slug: string) => {
    setHoveredVideoId(null)
    setActiveCategory(slug)
  }

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!config.animation.enableDragScroll || e.pointerType !== 'mouse' || e.button !== 0) return
    const target = e.target as HTMLElement
    if (target.closest('button, a')) return

    const track = carouselRef.current
    if (!track) return
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScroll: track.scrollLeft,
    }
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current
    const track = carouselRef.current
    if (!state.active || !track) return
    const deltaX = e.clientX - state.startX
    if (!state.moved && Math.abs(deltaX) > 6) {
      state.moved = true
      setDragging(true)
    }
    if (state.moved) {
      track.scrollLeft = state.startScroll - deltaX
    }
  }

  const endDrag = () => {
    dragStateRef.current.active = false
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false
      setDragging(false)
    }
  }

  if (!config.visible || !config.design.visible) return null

  const colors = resolveDesignColors(config.design)
  const hoverVideoEnabled =
    config.animation.videoHoverPreview &&
    !reducedMotion &&
    !isMobileViewport &&
    !activeVideoProject &&
    !showAllWork

  const sectionStyles = {
    '--sw-bg': colors.bg,
    '--sw-heading': colors.heading,
    '--sw-body': colors.body,
    '--sw-accent': colors.accent,
    '--sw-btn-bg': colors.buttonBg,
    '--sw-btn-fg': colors.buttonText,
    '--sw-border': colors.border,
    '--sw-radius': `${config.design.borderRadiusPx}px`,
    '--sw-desktop-display': config.desktop.visible ? 'block' : 'none',
    '--sw-mobile-display': config.mobile.visible ? 'block' : 'none',
    '--sw-desktop-gap': `${config.desktop.carouselSpacingPx}px`,
    '--sw-desktop-pt': `${config.desktop.paddingTop}px`,
    '--sw-desktop-pb': `${config.desktop.paddingBottom}px`,
    '--sw-mobile-gap': `${config.mobile.carouselSpacingPx}px`,
    '--sw-mobile-pt': `${config.mobile.paddingTop}px`,
    '--sw-mobile-pb': `${config.mobile.paddingBottom}px`,
  } as CSSProperties

  const getCategoryLabel = (slug: string) =>
    visibleCategories.find((c) => c.slug === slug)?.label ?? slug

  const openProjectModal = (project: PortfolioItemConfig, trigger: HTMLElement | null) => {
    returnFocusElRef.current = trigger
    setActiveDetailProject(project)
  }

  const openVideoModal = (project: PortfolioItemConfig, trigger: HTMLElement | null) => {
    returnFocusElRef.current = trigger
    setHoveredVideoId(null)
    setActiveVideoProject(project)
  }

  return (
    <section
      id={config.id}
      ref={sectionRef}
      className="sw-section"
      style={sectionStyles}
      aria-labelledby="sw-heading"
    >
      <div className="sw-aura" aria-hidden="true" />

      {config.animation.enableGeometricAccents && (
        <div className="sw-geos" aria-hidden="true">
          <div className="sw-geo sw-geo-triangle" data-depth="12" />
          <div className="sw-geo sw-geo-circle" data-depth="-10" />
          <div className="sw-geo sw-geo-semicircle" data-depth="8" />
          <div className="sw-geo sw-geo-square" data-depth="-14" />
        </div>
      )}

      <Container>
        <div className="sw-head">
          <div>
            {config.content.eyebrow && (<p className="sw-eyebrow" data-sw-reveal="">
              {config.content.eyebrow}
            </p>)}
            <h2 id="sw-heading" className="sw-heading" data-sw-reveal="">
              {config.content.headingPrefix}
              <span className="sw-highlight">{config.content.headingHighlight}</span>
              {config.content.headingSuffix}
            </h2>
            {config.content.description && (<p className="sw-description" data-sw-reveal="">
              {config.content.description}
            </p>)}
          </div>

          <div data-sw-reveal="">
            <Button
              className="sw-view-all"
              aria-haspopup="dialog"
              onClick={(e) => {
                returnFocusElRef.current = e.currentTarget
                setHoveredVideoId(null)
                setShowAllWork(true)
              }}
            >
              <span>{config.content.ctaLabel}</span>
              <span className="sw-arrow-circle" aria-hidden="true">
                <ArrowUpRight size={17} />
              </span>
            </Button>
          </div>
        </div>

        {config.content.enableCategoryFilter && visibleCategories.length > 0 && (
          <div className="sw-filters-wrap" data-sw-reveal="">
            <div
              className="sw-filters"
              role="group"
              aria-label="Filter selected work by service"
            >
              {visibleCategories.map((cat) => {
                const active = activeCategory === cat.slug
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className="sw-filter-btn"
                    aria-pressed={active}
                    onClick={() => selectCategory(cat.slug)}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </Container>

      <div className="sw-carousel-shell">
        {filteredProjects.length > 0 ? (
          <div
            ref={carouselRef}
            className="sw-carousel"
            role="region"
            aria-label="Selected portfolio projects"
            data-dragging={dragging ? 'true' : undefined}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={endDrag}
          >
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                categoryLabel={getCategoryLabel(project.categorySlug)}
                isMobileViewport={isMobileViewport}
                hoverVideoEnabled={hoverVideoEnabled}
                isHoveredPreview={hoveredVideoId === project.id}
                onHoverChange={setHoveredVideoId}
                onOpenProject={openProjectModal}
                onOpenVideo={openVideoModal}
              />
            ))}
          </div>
        ) : (
          <Container>
            <div className="sw-empty-state">
              No projects published under this service filter yet.
            </div>
          </Container>
        )}
      </div>

      {activeDetailProject && (
        <ProjectDetailModal
          project={activeDetailProject}
          categoryLabel={getCategoryLabel(activeDetailProject.categorySlug)}
          onClose={() => {
            setActiveDetailProject(null)
            returnFocusElRef.current?.focus({ preventScroll: true })
          }}
        />
      )}

      {activeVideoProject && activeVideoProject.video && (
        <VideoModal
          src={activeVideoProject.video.url}
          title={activeVideoProject.title}
          aspectRatio={
            activeVideoProject.mediaAspectRatio === '9/16'
              ? '9/16'
              : activeVideoProject.mediaAspectRatio === '4/5'
                ? '4/5'
                : '16/9'
          }
          close={() => {
            setActiveVideoProject(null)
            returnFocusElRef.current?.focus({ preventScroll: true })
          }}
        />
      )}

      {showAllWork && (
        <AllWorkModal
          projects={visibleProjects}
          categories={visibleCategories}
          initialCategory={activeCategory}
          onSelectProject={(project) => {
            setShowAllWork(false)
            if (project.mediaType === 'video' && project.video) {
              setActiveVideoProject(project)
            } else {
              setActiveDetailProject(project)
            }
          }}
          onClose={() => {
            setShowAllWork(false)
            returnFocusElRef.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </section>
  )
}
