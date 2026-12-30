import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Play } from 'lucide-react'
import { gsap } from '../../animation/studio'
import { Container } from '../layout/Layout'
import { ShowreelHeading } from './showreel/ShowreelHeading'
import { VerticalReelCard } from './showreel/VerticalReelCard'
import { ShowreelVideoModal } from './showreel/ShowreelVideoModal'
import { initShowreelMotion } from './showreel/showreelMotion'
import {
  resolveShowreelColors,
  resolveShowreelPlaybackSource,
  sanitizeShowreelConfig,
} from '../../config/sections/showreel.config'
import type { ShowreelMontageItem, ShowreelSectionConfig } from '../../types/cms'
import './CinematicShowreelSection.css'

export interface CinematicShowreelSectionProps {
  config?: Partial<ShowreelSectionConfig>
}

interface ActiveModalMedia {
  title: string
  description: string
  url: string | null
  provider: ShowreelSectionConfig['content']['videoProvider']
}

export function CinematicShowreelSection({ config: rawConfig }: CinematicShowreelSectionProps) {
  const config = useMemo(() => sanitizeShowreelConfig(rawConfig), [rawConfig])
  const colors = useMemo(() => resolveShowreelColors(config.design), [config.design])

  const sectionRef = useRef<HTMLElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)

  const [modalMedia, setModalMedia] = useState<ActiveModalMedia | null>(null)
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
  const [shortViewport, setShortViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight < 520 : false,
  )

  useEffect(() => {
    const motionQ = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobileQ = window.matchMedia('(max-width: 47.999rem)')
    const sync = () => {
      setReducedMotion(motionQ.matches)
      setIsMobileViewport(mobileQ.matches)
      setShortViewport(window.innerHeight < 520)
    }
    sync()
    motionQ.addEventListener('change', sync)
    mobileQ.addEventListener('change', sync)
    window.addEventListener('resize', sync)
    return () => {
      motionQ.removeEventListener('change', sync)
      mobileQ.removeEventListener('change', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])

  const visibleReels = useMemo(
    () =>
      config.content.montageItems
        .filter((item) => item.visible && Boolean(item.desktopMedia?.url))
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [config.content.montageItems],
  )

  const fullShowreelMedia = useMemo(
    () =>
      resolveShowreelPlaybackSource(
        config.content.fullShowreelUrl,
        config.content.videoProvider,
      ),
    [config.content.fullShowreelUrl, config.content.videoProvider],
  )

  const activePlayback = useMemo(
    () =>
      modalMedia
        ? resolveShowreelPlaybackSource(modalMedia.url, modalMedia.provider)
        : null,
    [modalMedia],
  )

  const motionActive =
    config.animation.enabled &&
    !reducedMotion &&
    (!isMobileViewport || config.animation.mobileEnabled)

  useEffect(() => {
    const root = sectionRef.current
    if (!root || !motionActive) return
    const compact = window.matchMedia('(max-width: 47.999rem)').matches
    const ctx = gsap.context(() => {
      initShowreelMotion(root, compact, shortViewport, config)
    }, root)
    return () => ctx.revert()
  }, [motionActive, shortViewport, config])

  if (
    !config.visible ||
    !config.design.visible ||
    (!config.mobile.visible && isMobileViewport) ||
    (!config.desktop.visible && !isMobileViewport)
  ) {
    return null
  }

  const handleOpenFullReel = (trigger: HTMLButtonElement) => {
    if (fullShowreelMedia.kind === 'none') return
    returnFocusRef.current = trigger
    setModalMedia({
      title: config.content.videoTitle,
      description: config.content.videoDescription,
      url: config.content.fullShowreelUrl,
      provider: config.content.videoProvider,
    })
  }

  const handlePlayReelCard = (item: ShowreelMontageItem, trigger: HTMLButtonElement) => {
    const url = item.videoUrl ?? config.content.fullShowreelUrl
    const provider = item.videoProvider ?? config.content.videoProvider
    if (!url || provider === 'none') return
    returnFocusRef.current = trigger
    setModalMedia({
      title: `${item.title}${item.subtitle ? ` — ${item.subtitle}` : ''}`,
      description: config.content.videoDescription,
      url,
      provider,
    })
  }

  const activePoster =
    isMobileViewport && config.content.mobilePoster?.url
      ? config.content.mobilePoster
      : config.content.desktopPoster

  const sectionStyles = {
    '--sr-bg': colors.bg,
    '--sr-heading': colors.heading,
    '--sr-highlight': colors.highlight,
    '--sr-desc': colors.desc,
    '--sr-play-bg': colors.playBg,
    '--sr-play-fg': colors.playIcon,
    '--sr-overlay-color': colors.overlay,
    '--sr-overlay-opacity': String(config.design.overlayOpacity),
    '--sr-heading-weight': String(config.design.headingWeight),
    '--sr-desktop-display': config.desktop.visible ? 'block' : 'none',
    '--sr-mobile-display': config.mobile.visible ? 'block' : 'none',
    '--sr-desktop-pt': `${config.desktop.paddingTop}px`,
    '--sr-desktop-pb': `${config.desktop.paddingBottom}px`,
    '--sr-desktop-px': `${config.desktop.paddingX}px`,
    '--sr-desktop-h-size': `${config.desktop.headingSizePx}px`,
    '--sr-desktop-h-lh': String(config.desktop.headingLineHeight),
    '--sr-desktop-h-ls': `${config.desktop.headingLetterSpacingEm}em`,
    '--sr-desktop-desc-size': `${config.desktop.bodySizePx}px`,
    '--sr-desktop-gap': `${config.desktop.headingGapPx}px`,
    '--sr-desktop-radius': `${config.desktop.borderRadiusPx}px`,
    '--sr-desktop-obj': config.desktop.mediaObjectPosition,
    '--sr-mobile-pt': `${config.mobile.paddingTop}px`,
    '--sr-mobile-pb': `${config.mobile.paddingBottom}px`,
    '--sr-mobile-h-size': `${config.mobile.headingSizePx}px`,
    '--sr-mobile-h-lh': String(config.mobile.headingLineHeight),
    '--sr-mobile-desc-size': `${config.mobile.descSizePx}px`,
    '--sr-mobile-gap': `${config.mobile.headingGapPx}px`,
    '--sr-mobile-radius': `${config.mobile.borderRadiusPx}px`,
    '--sr-mobile-obj': config.mobile.mediaObjectPosition,
  } as CSSProperties

  const hasHeadingRow = config.content.showHeading || config.content.showDescription

  return (
    <section
      id={config.id}
      ref={sectionRef}
      className="sr-section"
      style={sectionStyles}
      aria-labelledby={config.content.showHeading ? 'sr-heading' : undefined}
      aria-label={!config.content.showHeading ? config.content.videoTitle : undefined}
      data-gradient={config.design.gradientPreset === 'brand' ? 'brand' : 'none'}
    >
      <div className="sr-aura" aria-hidden="true" />

      <Container>
        <div className="sr-shell">
          {(hasHeadingRow || (config.content.showVideo && fullShowreelMedia.kind !== 'none')) && (
            <div className="sr-top-bar">
              <ShowreelHeading
                content={config.content}
                align={isMobileViewport ? config.mobile.contentAlign : config.desktop.contentAlign}
              />

              {config.content.showVideo && fullShowreelMedia.kind !== 'none' && (
                <button
                  type="button"
                  className="sr-full-cta"
                  aria-label={config.content.playButtonLabel || 'Play showreel'}
                  onClick={(e) => handleOpenFullReel(e.currentTarget)}
                >
                  <span className="sr-full-cta-circle" aria-hidden="true">
                    <Play size={16} fill="currentColor" />
                  </span>
                </button>
              )}
            </div>
          )}

          {config.content.showVideo && visibleReels.length > 0 && (
            <div className="sr-reels-grid">
              {visibleReels.map((item, idx) => (
                <VerticalReelCard
                  key={item.id}
                  item={item}
                  index={idx}
                  isMobile={isMobileViewport}
                  reducedMotion={reducedMotion}
                  enablePreviewHover={config.animation.enablePreviewAutoplay}
                  objectPosition={
                    isMobileViewport
                      ? config.mobile.mediaObjectPosition
                      : config.desktop.mediaObjectPosition
                  }
                  onPlay={handlePlayReelCard}
                />
              ))}
            </div>
          )}

          {config.content.showVideo && visibleReels.length === 0 && (
            <div className="sr-video-frame">
              <button
                type="button"
                className="sr-video-fallback-btn"
                onClick={(e) => handleOpenFullReel(e.currentTarget)}
                aria-label={config.content.playButtonLabel}
              >
                <img
                  className="sr-poster-img"
                  src={activePoster.url}
                  alt={activePoster.alt}
                  width={activePoster.width}
                  height={activePoster.height}
                  loading="lazy"
                  decoding="async"
                />
                <span className="sr-reel-play-badge sr-fallback-play" aria-hidden="true">
                  <Play size={20} fill="currentColor" />
                </span>
              </button>
            </div>
          )}
        </div>
      </Container>

      {modalMedia && activePlayback && activePlayback.kind !== 'none' && (
        <ShowreelVideoModal
          media={activePlayback}
          title={modalMedia.title}
          description={modalMedia.description}
          captionsUrl={config.content.captionsUrl}
          captionsLabel={config.content.captionsLabel}
          transitionMs={config.animation.modalTransitionMs}
          onClose={() => {
            setModalMedia(null)
            returnFocusRef.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </section>
  )
}
