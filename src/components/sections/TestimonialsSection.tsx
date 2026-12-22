import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  filterRenderableTestimonials,
  resolveTestimonialVideo,
  sanitizeTestimonialsConfig,
  testimonialsConfig,
} from '../../config/sections/testimonials.config'
import { resolveSafeColor } from '../../config/sections/trustedBrands.config'
import type {
  AboutAccentShapeKind,
  TestimonialItemConfig,
  TestimonialsSectionConfig,
} from '../../types/cms'
import { ActiveClientPortrait } from './testimonials/ActiveClientPortrait'
import { NextClientPortrait } from './testimonials/NextClientPortrait'
import { TestimonialClientDetails } from './testimonials/TestimonialClientDetails'
import { TestimonialNavigation } from './testimonials/TestimonialNavigation'
import { TestimonialQuote } from './testimonials/TestimonialQuote'
import {
  initTestimonialsEntrance,
  runTestimonialsTransition,
} from './testimonials/testimonialsMotion'
import { VideoTestimonialModal } from './testimonials/VideoTestimonialModal'
import './TestimonialsSection.css'

interface TestimonialsSectionProps {
  config?: TestimonialsSectionConfig
  /** Allows QA or CMS preview mode to simulate production approval filtering inside dev mode. */
  forceApprovedOnly?: boolean
}

function GeometricShape({
  kind,
  color,
  className = '',
}: {
  kind: AboutAccentShapeKind
  color: string
  className?: string
}) {
  return (
    <div
      className={`tm-geo-item is-${kind} ${className}`.trim()}
      data-tm-geo={kind}
      style={{ color }}
      aria-hidden="true"
    >
      {kind === 'triangle' && (
        <svg viewBox="0 0 64 64" fill="none" className="tm-geo-svg">
          <polygon points="32,7 58,54 6,54" fill="currentColor" />
        </svg>
      )}
      {kind === 'circle' && (
        <svg viewBox="0 0 64 64" fill="none" className="tm-geo-svg">
          <circle cx="32" cy="32" r="24" fill="currentColor" />
        </svg>
      )}
      {kind === 'semicircle' && (
        <svg viewBox="0 0 64 64" fill="none" className="tm-geo-svg">
          <path d="M8 44A24 24 0 0 1 56 44Z" fill="currentColor" />
        </svg>
      )}
      {kind === 'square' && (
        <svg viewBox="0 0 64 64" fill="none" className="tm-geo-svg">
          <rect
            x="16"
            y="16"
            width="32"
            height="32"
            rx="3"
            transform="rotate(45 32 32)"
            fill="currentColor"
          />
        </svg>
      )}
    </div>
  )
}

interface SlideTransitionState {
  currentIndex: number
  outgoingIndex: number | null
  direction: 1 | -1
  transitionKey: number
}

export function TestimonialsSection({
  config = testimonialsConfig,
  forceApprovedOnly = false,
}: TestimonialsSectionProps) {
  const safeConfig = sanitizeTestimonialsConfig(config)
  const { content, design, desktop, mobile, animation } = safeConfig

  const renderableItems = useMemo(
    () =>
      filterRenderableTestimonials(content.testimonials, {
        isDev: import.meta.env.DEV,
        showPlaceholdersInDev: design.showPlaceholdersInDev,
        forceApprovedOnly,
      }),
    [content.testimonials, design.showPlaceholdersInDev, forceApprovedOnly],
  )

  const total = renderableItems.length
  const [slideState, setSlideState] = useState<SlideTransitionState>({
    currentIndex: 0,
    outgoingIndex: null,
    direction: 1,
    transitionKey: 0,
  })
  const [isAutoplayPaused, setIsAutoplayPaused] = useState(false)
  const [isInteracting, setIsInteracting] = useState(false)
  const [isInViewport, setIsInViewport] = useState(false)
  const [videoItem, setVideoItem] = useState<TestimonialItemConfig | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const transitionTlRef = useRef<ReturnType<typeof runTestimonialsTransition>>(null)
  const videoOpenerRef = useRef<HTMLElement | null>(null)
  const pointerStateRef = useRef<{
    active: boolean
    startX: number
    startY: number
  }>({ active: false, startX: 0, startY: 0 })

  const activeIndex =
    total > 0 ? Math.min(Math.max(0, slideState.currentIndex), total - 1) : 0
  const outgoingIndex =
    total > 1 &&
    slideState.outgoingIndex !== null &&
    slideState.outgoingIndex < total &&
    slideState.outgoingIndex !== activeIndex
      ? slideState.outgoingIndex
      : null

  const activeItem = total > 0 ? renderableItems[activeIndex] : null
  const nextIndex = total > 1 ? (activeIndex + 1) % total : null
  const nextItem = nextIndex !== null ? renderableItems[nextIndex] : null
  const outgoingItem = outgoingIndex !== null ? renderableItems[outgoingIndex] : null
  const outgoingNextIndex =
    outgoingIndex !== null && total > 1 ? (outgoingIndex + 1) % total : null
  const outgoingNextItem =
    outgoingNextIndex !== null ? renderableItems[outgoingNextIndex] : null

  const goToIndex = useCallback(
    (targetIndex: number, explicitDir?: 1 | -1) => {
      if (total <= 1) return

      setSlideState((prev) => {
        const cur = Math.min(Math.max(0, prev.currentIndex), total - 1)
        const normalizedTarget = animation.enableLooping
          ? ((targetIndex % total) + total) % total
          : Math.min(Math.max(0, targetIndex), total - 1)

        if (normalizedTarget === cur) return prev

        const dir: 1 | -1 =
          explicitDir ?? (normalizedTarget > cur ? 1 : -1)

        return {
          currentIndex: normalizedTarget,
          outgoingIndex: cur,
          direction: dir,
          transitionKey: prev.transitionKey + 1,
        }
      })
    },
    [total, animation.enableLooping],
  )

  const handleNext = useCallback(() => {
    goToIndex(activeIndex + 1, 1)
  }, [goToIndex, activeIndex])

  const handlePrev = useCallback(() => {
    goToIndex(activeIndex - 1, -1)
  }, [goToIndex, activeIndex])

  // Initial scroll entrance & geometric idle animations
  useEffect(() => {
    const root = sectionRef.current
    if (!root || !safeConfig.visible || !design.visible) return
    const cleanup = initTestimonialsEntrance(root, animation)
    return cleanup
  }, [safeConfig.visible, design.visible, animation])

  // Track viewport presence so off-screen autoplay pauses automatically
  useEffect(() => {
    const root = sectionRef.current
    if (!root || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsInViewport(entries[0].isIntersecting)
      },
      { threshold: 0.15 },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  // Synchronized slide portrait + quote transitions
  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage || slideState.transitionKey === 0) return

    transitionTlRef.current?.progress(1).kill()
    const tl = runTestimonialsTransition({
      stageRoot: stage,
      direction: slideState.direction,
      animation,
    })
    transitionTlRef.current = tl

    return () => {
      tl?.progress(1).kill()
    }
  }, [slideState.transitionKey, slideState.direction, animation])

  // Optional autoplay (disabled by default)
  useEffect(() => {
    if (
      !animation.enableAutoplay ||
      isAutoplayPaused ||
      isInteracting ||
      !isInViewport ||
      Boolean(videoItem) ||
      total <= 1
    ) {
      return
    }

    const timer = window.setInterval(() => {
      handleNext()
    }, animation.autoplayIntervalMs)

    return () => window.clearInterval(timer)
  }, [
    animation.enableAutoplay,
    animation.autoplayIntervalMs,
    isAutoplayPaused,
    isInteracting,
    isInViewport,
    videoItem,
    total,
    handleNext,
  ])

  if (!safeConfig.visible || !design.visible) return null
  if (total === 0 && design.emptyBehavior === 'hide') return null

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (total <= 1 || videoItem) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      handleNext()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      handlePrev()
    }
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (total <= 1) return
    const isTouch = event.pointerType === 'touch'
    if (isTouch && !animation.enableMobileSwipe) return
    if (!isTouch && !animation.enableDrag) return

    const target = event.target as HTMLElement | null
    if (target?.closest('button, a, blockquote')) return

    pointerStateRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
    }
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const ptr = pointerStateRef.current
    if (!ptr.active) return
    pointerStateRef.current.active = false

    const dx = event.clientX - ptr.startX
    const dy = event.clientY - ptr.startY
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) + 8) {
      if (dx < 0) {
        handleNext()
      } else {
        handlePrev()
      }
    }
  }

  const activeVideoResolved = videoItem ? resolveTestimonialVideo(videoItem) : null

  const sectionVars = {
    '--tm-bg': resolveSafeColor(design.backgroundColor, '#08080C'),
    '--tm-heading-color': resolveSafeColor(design.headingColor, '#FFFFFF'),
    '--tm-highlight-color': resolveSafeColor(design.highlightColor, '#DAFF55'),
    '--tm-quote-color': resolveSafeColor(design.quoteColor, '#FFFFFF'),
    '--tm-quote-mark-color': resolveSafeColor(design.quoteMarkColor, '#8F78FA'),
    '--tm-client-name-color': resolveSafeColor(design.clientNameColor, '#FFFFFF'),
    '--tm-designation-color': resolveSafeColor(design.designationColor, '#B5B5C2'),
    '--tm-prev-bg': resolveSafeColor(design.prevButtonBgColor, 'transparent'),
    '--tm-prev-border': resolveSafeColor(design.prevButtonBorderColor, '#FFFFFF33'),
    '--tm-prev-icon': resolveSafeColor(design.prevButtonIconColor, '#FFFFFF'),
    '--tm-next-bg': resolveSafeColor(design.nextButtonBgColor, '#DAFF55'),
    '--tm-next-icon': resolveSafeColor(design.nextButtonIconColor, '#08080C'),
    '--tm-track-color': resolveSafeColor(design.progressTrackColor, '#FFFFFF1F'),
    '--tm-fill-color': resolveSafeColor(design.progressFillColor, '#DAFF55'),
    '--tm-portrait-bg': resolveSafeColor(design.portraitFrameBgColor, '#101018'),
    '--tm-border': resolveSafeColor(design.borderColor, '#FFFFFF1A'),
    '--tm-heading-weight': String(design.headingWeight),
    '--tm-pad-top-desktop': `${desktop.paddingTop}px`,
    '--tm-pad-bottom-desktop': `${desktop.paddingBottom}px`,
    '--tm-pad-x-desktop': `${desktop.paddingX}px`,
    '--tm-heading-desktop': String(desktop.headingSizePx),
    '--tm-heading-align-desktop': desktop.headingAlign,
    '--tm-quote-desktop': String(desktop.quoteSizePx),
    '--tm-quote-lh-desktop': String(desktop.quoteLineHeight),
    '--tm-name-desktop': String(desktop.clientNameSizePx),
    '--tm-role-desktop': String(desktop.designationSizePx),
    '--tm-active-width-pct': `${desktop.activePortraitWidthPct}%`,
    '--tm-next-width-pct': `${desktop.nextPortraitWidthPct}%`,
    '--tm-portrait-aspect-desktop':
      desktop.activePortraitAspectRatio === '4/5' ? '4 / 5' : '3 / 4',
    '--tm-radius-desktop': `${desktop.portraitBorderRadiusPx}px`,
    '--tm-gap-desktop': `${desktop.contentGapPx}px`,
    '--tm-nav-size-desktop': `${desktop.navButtonSizePx}px`,
    '--tm-artwork-desktop': `${desktop.artworkSizePx}px`,
    '--tm-pad-top-mobile': `${mobile.paddingTop}px`,
    '--tm-pad-bottom-mobile': `${mobile.paddingBottom}px`,
    '--tm-pad-x-mobile': `${mobile.paddingX}px`,
    '--tm-heading-mobile': String(mobile.headingSizePx),
    '--tm-heading-align-mobile': mobile.headingAlign,
    '--tm-quote-mobile': String(mobile.quoteSizePx),
    '--tm-quote-lh-mobile': String(mobile.quoteLineHeight),
    '--tm-name-mobile': String(mobile.clientNameSizePx),
    '--tm-role-mobile': String(mobile.designationSizePx),
    '--tm-portrait-width-mobile': `${mobile.portraitWidthPct}%`,
    '--tm-portrait-aspect-mobile':
      mobile.portraitAspectRatio === '3/4' ? '3 / 4' : '4 / 5',
    '--tm-radius-mobile': `${mobile.portraitBorderRadiusPx}px`,
    '--tm-gap-mobile': `${mobile.contentSpacingPx}px`,
    '--tm-nav-size-mobile': `${mobile.navButtonSizePx}px`,
    '--tm-artwork-mobile': `${mobile.artworkSizePx}px`,
  } as CSSProperties

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className={[
        'testimonial-section',
        desktop.visible ? 'tm-desktop-visible' : 'tm-desktop-hidden',
        mobile.visible ? 'tm-mobile-visible' : 'tm-mobile-hidden',
      ].join(' ')}
      style={sectionVars}
      aria-labelledby="tm-heading"
      onKeyDown={handleKeyDown}
    >
      <div className="tm-container">
        {content.showHeading && (
          <div className="tm-header">
            <h2 id="tm-heading" className="tm-heading">
              <span className="tm-heading-line">
                <span className="tm-heading-line-inner" data-tm-heading-line>
                  {content.headingLine1}
                </span>
              </span>
              {content.headingHighlight && (
                <span className="tm-heading-line is-highlighted">
                  <span className="tm-heading-line-inner" data-tm-heading-line>
                    {content.headingHighlight}
                  </span>
                </span>
              )}
            </h2>

            {content.showDescription && content.description && (
              <p className="tm-description" data-tm-entrance="desc">
                {content.description}
              </p>
            )}

            {design.showGeometricAccents && design.accentVisibility.triangle && (
              <div className="tm-header-geo">
                <GeometricShape kind="triangle" color="#F0E3F5" />
              </div>
            )}
          </div>
        )}

        {total === 0 ? (
          <div className="tm-empty-card" role="status">
            <h3 className="tm-empty-headline">{content.emptyFallbackHeadline}</h3>
            {content.emptyFallbackBody && (
              <p className="tm-empty-body">{content.emptyFallbackBody}</p>
            )}
          </div>
        ) : (
          activeItem && (
            <div
              ref={stageRef}
              className="tm-carousel-stage"
              role="region"
              aria-roledescription="carousel"
              aria-label="Client testimonials"
              onMouseEnter={() => setIsInteracting(true)}
              onMouseLeave={() => {
                setIsInteracting(false)
                pointerStateRef.current.active = false
              }}
              onFocusCapture={() => setIsInteracting(true)}
              onBlurCapture={() => setIsInteracting(false)}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                pointerStateRef.current.active = false
              }}
            >
              <div className="sr-only" aria-live="polite" aria-atomic="true">
                Showing testimonial {activeIndex + 1} of {total}:{' '}
                {activeItem.clientName}, {activeItem.companyName}
              </div>

              <div
                className={[
                  'tm-stage-grid',
                  total <= 1 || !desktop.showNextPortrait ? 'no-next-portrait' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <div className="tm-portraits-row-mobile">
                  <ActiveClientPortrait
                    activeItem={activeItem}
                    activeIndex={activeIndex}
                    outgoingItem={outgoingItem}
                    outgoingIndex={outgoingIndex}
                    transitionKey={slideState.transitionKey}
                    showVideoTrigger={content.showVideoTrigger}
                    onOpenVideo={(item, trigger) => {
                      videoOpenerRef.current = trigger
                      setVideoItem(item)
                    }}
                  />

                  {total > 1 && (
                    <NextClientPortrait
                      nextItem={nextItem}
                      nextIndex={nextIndex}
                      outgoingNextItem={outgoingNextItem}
                      outgoingNextIndex={outgoingNextIndex}
                      transitionKey={slideState.transitionKey}
                      grayscaleInactive={animation.grayscaleInactive}
                      showDesktop={desktop.showNextPortrait}
                      showMobile={mobile.showNextPortrait}
                      onSelectNext={handleNext}
                    />
                  )}
                </div>

                <div className="tm-content-col">
                  <div>
                    <TestimonialQuote
                      item={activeItem}
                      transitionKey={slideState.transitionKey}
                    />
                    <TestimonialClientDetails
                      item={activeItem}
                      transitionKey={slideState.transitionKey}
                      showServiceCategory={content.showServiceCategory}
                      showCompanyLogo={content.showCompanyLogo}
                      showVerifiedRating={content.showVerifiedRating}
                    />
                  </div>

                  {total > 1 && (
                    <TestimonialNavigation
                      currentIndex={activeIndex}
                      total={total}
                      showDots={design.showPaginationDots}
                      showOnMobile={mobile.showNavigation}
                      autoplayEnabled={animation.enableAutoplay}
                      isAutoplayPaused={isAutoplayPaused}
                      onPrev={handlePrev}
                      onNext={handleNext}
                      onSelectIndex={(idx) => goToIndex(idx)}
                      onToggleAutoplay={() =>
                        setIsAutoplayPaused((prev) => !prev)
                      }
                    />
                  )}
                </div>
              </div>

              {design.showGeometricAccents && (
                <>
                  {design.accentVisibility.circle && (
                    <div className="tm-portrait-corner-geo">
                      <GeometricShape kind="circle" color="#F67040" />
                    </div>
                  )}
                  <div className="tm-stage-accent-bottom">
                    {design.accentVisibility.semicircle && (
                      <GeometricShape kind="semicircle" color="#0028BD" />
                    )}
                    {design.accentVisibility.square && (
                      <GeometricShape kind="square" color="#DAFF55" />
                    )}
                  </div>
                </>
              )}
            </div>
          )
        )}
      </div>

      {videoItem && activeVideoResolved && (
        <VideoTestimonialModal
          media={activeVideoResolved}
          clientName={videoItem.clientName}
          designation={videoItem.designation}
          companyName={videoItem.companyName}
          captionsUrl={videoItem.captionsUrl}
          onClose={() => {
            setVideoItem(null)
            window.requestAnimationFrame(() => {
              videoOpenerRef.current?.focus({ preventScroll: true })
            })
          }}
        />
      )}
    </section>
  )
}
