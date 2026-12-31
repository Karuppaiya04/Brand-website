import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useStudioMotion } from '../../hooks/useStudioMotion'
import { Container } from '../layout/Layout'
import { ServiceDetailsModal } from '../ui/ServiceDetailsModal'
import { resolveSafeColor } from '../../config/sections/trustedBrands.config'
import {
  resolveServiceCardPalette,
  sanitizeServicesConfig,
} from '../../config/sections/services.config'
import type { ServiceCardConfig, ServicesSectionConfig } from '../../types/cms'
import { servicesMotion } from './servicesMotion'
import './ServicesSection.css'

export interface ServicesSectionProps {
  config?: Partial<ServicesSectionConfig>
}

function SparkleGlyph() {
  return (
    <span className="svc-sparkle" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
      </svg>
    </span>
  )
}

interface ServiceCardItemProps {
  service: ServiceCardConfig
  index: number
  isMobileViewport: boolean
  isMobileActive: boolean
  hoverEnabled: boolean
  onOpenDetail: (service: ServiceCardConfig, triggerEl: HTMLElement | null) => void
}

function ServiceCard({
  service,
  index,
  isMobileViewport,
  isMobileActive,
  hoverEnabled,
  onOpenDetail,
}: ServiceCardItemProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const palette = resolveServiceCardPalette(service)
  const activeArtwork =
    isMobileViewport && service.mobileArtwork ? service.mobileArtwork : service.artwork

  const cardStyle = {
    '--card-bg': palette.bg,
    '--card-fg': palette.fg,
    '--card-muted': palette.muted,
    '--card-hover-bg': palette.hoverBg,
    '--card-hover-fg': palette.hoverFg,
  } as CSSProperties

  return (
    <article
      className="svc-card"
      style={cardStyle}
      data-surface={service.defaultSurface}
      data-index={index}
      data-hover-enabled={hoverEnabled ? 'true' : 'false'}
      data-mobile-active={isMobileActive ? 'true' : undefined}
    >
      <div className="svc-card-corner-accent" aria-hidden="true" />

      <div className="svc-card-top">
        <span className="svc-num">{service.number}</span>
        <h3 className="svc-title">{service.title}</h3>
        <p className="svc-desc">{service.description}</p>
      </div>

      <div className="svc-card-bottom">
        <button
          ref={triggerRef}
          type="button"
          className="svc-know-more"
          aria-haspopup="dialog"
          onClick={() => onOpenDetail(service, triggerRef.current)}
        >
          <span>{service.ctaLabel}</span>
          <span className="svc-know-circle" aria-hidden="true">
            <ArrowUpRight size={15} />
          </span>
        </button>

        <div className="svc-art-stage" aria-hidden="true">
          <div className="svc-art-entrance">
            <div className="svc-art-pointer">
              <img
                className="svc-art-img"
                src={activeArtwork.url}
                alt=""
                width={activeArtwork.width}
                height={activeArtwork.height}
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export function ServicesSection({ config: rawConfig }: ServicesSectionProps) {
  const config = useMemo(() => sanitizeServicesConfig(rawConfig), [rawConfig])

  const motionSetup = useCallback(
    (root: HTMLElement, compact: boolean) => {
      if (!config.animation.enabled || (compact && !config.animation.mobileEnabled)) return
      return servicesMotion(root, compact, config.animation)
    },
    [config.animation],
  )
  const sectionRef = useStudioMotion<HTMLElement>(motionSetup)

  const carouselRef = useRef<HTMLDivElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startScroll: 0,
  })

  const visibleServices = useMemo(
    () =>
      config.content.services
        .filter((s) => s.visible)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [config.content.services],
  )

  const [activeServiceModal, setActiveServiceModal] = useState<ServiceCardConfig | null>(null)
  const [dragging, setDragging] = useState(false)
  const [canScroll, setCanScroll] = useState(true)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isInteracting, setIsInteracting] = useState(false)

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

  const syncCarouselMetrics = useCallback(() => {
    const track = carouselRef.current
    if (!track) return
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth)
    const scrollable = maxScroll > 6
    const ratio = scrollable ? Math.min(1, Math.max(0, track.scrollLeft / maxScroll)) : 0
    const total = visibleServices.length
    const idx = total > 1 ? Math.min(total - 1, Math.round(ratio * (total - 1))) : 0

    setCanScroll(scrollable)
    setActiveIndex(idx)
  }, [visibleServices.length])

  useEffect(() => {
    const track = carouselRef.current
    if (!track) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(syncCarouselMetrics)
    }
    syncCarouselMetrics()
    track.addEventListener('scroll', onScroll, { passive: true })
    const observer = new ResizeObserver(syncCarouselMetrics)
    observer.observe(track)
    return () => {
      cancelAnimationFrame(raf)
      track.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [syncCarouselMetrics])

  const stepCarousel = useCallback(
    (direction: -1 | 1, wrapAround = false) => {
      const track = carouselRef.current
      if (!track) return
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth)
      if (wrapAround && direction === 1 && track.scrollLeft >= maxScroll - 6) {
        track.scrollTo({ left: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
        return
      }
      const firstCard = track.querySelector<HTMLElement>('.svc-card')
      const gap = isMobileViewport ? config.mobile.cardGapPx : config.desktop.cardGapPx
      const stepSize = firstCard
        ? firstCard.getBoundingClientRect().width + gap
        : track.clientWidth * 0.75

      track.scrollBy({
        left: direction * stepSize,
        behavior: reducedMotion ? 'auto' : 'smooth',
      })
    },
    [isMobileViewport, config.mobile.cardGapPx, config.desktop.cardGapPx, reducedMotion],
  )

  // Optional autoplay (disabled by default; pauses on interaction & reduced motion)
  useEffect(() => {
    if (
      !config.animation.carouselAutoplay ||
      isInteracting ||
      reducedMotion ||
      !canScroll ||
      activeServiceModal
    ) {
      return
    }
    const timer = window.setInterval(() => {
      stepCarousel(1, true)
    }, config.animation.carouselIntervalMs)
    return () => window.clearInterval(timer)
  }, [
    config.animation.carouselAutoplay,
    config.animation.carouselIntervalMs,
    isInteracting,
    reducedMotion,
    canScroll,
    activeServiceModal,
    stepCarousel,
  ])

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

  if (!config.visible || !config.design.visible || visibleServices.length === 0) {
    return null
  }

  const sectionStyles = {
    '--svc-bg': resolveSafeColor(config.design.backgroundColor, '#08080C'),
    '--svc-heading': resolveSafeColor(config.design.headingColor, '#FFFFFF'),
    '--svc-body': resolveSafeColor(config.design.bodyColor, '#B5B5C2'),
    '--svc-accent': resolveSafeColor(config.design.accentColor, '#DAFF55'),
    '--svc-border': resolveSafeColor(config.design.borderColor, 'rgba(255,255,255,0.1)'),
    '--svc-radius': `${config.design.borderRadiusPx}px`,
    '--svc-hover-ms': `${config.animation.hoverDurationMs}ms`,
    '--svc-art-rot': `${config.animation.artworkRotationDeg}deg`,
    '--svc-art-scale': String(config.animation.artworkScale),
    '--svc-desktop-display': config.desktop.visible ? 'block' : 'none',
    '--svc-mobile-display': config.mobile.visible ? 'block' : 'none',
    '--svc-desktop-pt': `${config.desktop.paddingTop}px`,
    '--svc-desktop-pb': `${config.desktop.paddingBottom}px`,
    '--svc-desktop-heading': `${config.desktop.headingSizePx}px`,
    '--svc-desktop-card-w': `${config.desktop.cardWidthPx}px`,
    '--svc-desktop-card-h': `${config.desktop.cardHeightPx}px`,
    '--svc-desktop-card-pad': `${config.desktop.cardPaddingPx}px`,
    '--svc-desktop-card-gap': `${config.desktop.cardGapPx}px`,
    '--svc-desktop-art-size': `${config.desktop.artworkSizePx}px`,
    '--svc-mobile-pt': `${config.mobile.paddingTop}px`,
    '--svc-mobile-pb': `${config.mobile.paddingBottom}px`,
    '--svc-mobile-heading': `${config.mobile.headingSizePx}px`,
    '--svc-mobile-card-pct': String(config.mobile.cardWidthPct),
    '--svc-mobile-card-h': `${config.mobile.cardHeightPx}px`,
    '--svc-mobile-card-pad': `${config.mobile.cardPaddingPx}px`,
    '--svc-mobile-card-gap': `${config.mobile.cardGapPx}px`,
    '--svc-mobile-art-size': `${config.mobile.artworkSizePx}px`,
  } as CSSProperties

  return (
    <section
      id={config.id}
      ref={sectionRef}
      className="svc-section"
      style={sectionStyles}
      aria-labelledby="svc-heading"
      data-gradient={config.design.gradientPreset === 'brand' ? 'brand' : 'none'}
    >
      <Container>
        <div className="svc-head">
          {config.content.eyebrow && (
            <p className="svc-eyebrow">
              {config.content.showSparkleIcon && <SparkleGlyph />}
              <span>{config.content.eyebrow}</span>
            </p>
          )}

          <h2 id="svc-heading" className="svc-heading">
            <span className="svc-line svc-line-circled">
              <span className="svc-circle-pill">
                <span>{config.content.headingLine1}</span>
                <svg
                  className="svc-hand-oval"
                  viewBox="0 0 360 118"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    className="svc-hand-oval-path"
                    d="M 192 103 C 88 106, 12 84, 14 54 C 16 22, 92 8, 198 11 C 296 14, 348 38, 345 64 C 342 88, 286 101, 174 97"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </span>
            </span>
            <span className="svc-line svc-line-sub">
              <span>
                {config.content.headingLine2Prefix}
                <span className="svc-heading-accent">{config.content.headingLine2Highlight}</span>
              </span>
            </span>
          </h2>

          {config.content.description && (<p className="svc-description">{config.content.description}</p>)}
        </div>
      </Container>

      <div
        className="svc-carousel-shell"
        onMouseEnter={() => setIsInteracting(true)}
        onMouseLeave={() => setIsInteracting(false)}
        onFocusCapture={() => setIsInteracting(true)}
        onBlurCapture={() => setIsInteracting(false)}
      >
        <div
          ref={carouselRef}
          className="svc-carousel"
          role="region"
          aria-label="Our agency services"
          tabIndex={0}
          data-dragging={dragging ? 'true' : undefined}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault()
              stepCarousel(1)
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault()
              stepCarousel(-1)
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
        >
          {visibleServices.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={index}
              isMobileViewport={isMobileViewport}
              isMobileActive={isMobileViewport && activeIndex === index}
              hoverEnabled={config.animation.enableHover && !reducedMotion}
              onOpenDetail={(svc, trigger) => {
                returnFocusRef.current = trigger
                setActiveServiceModal(svc)
              }}
            />
          ))}
        </div>
      </div>

      {activeServiceModal && (
        <ServiceDetailsModal
          service={activeServiceModal}
          isMobileViewport={isMobileViewport}
          onClose={() => {
            setActiveServiceModal(null)
            returnFocusRef.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </section>
  )
}
