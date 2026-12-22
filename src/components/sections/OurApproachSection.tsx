import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { gsap } from '../../animation/studio'
import { Container } from '../layout/Layout'
import { ApproachGeometricArtwork } from '../ui/ApproachGeometricArtwork'
import { resolveSafeColor } from '../../config/sections/trustedBrands.config'
import {
  resolveApproachCardColors,
  sanitizeOurApproachConfig,
} from '../../config/sections/ourApproach.config'
import type { ApproachStep, OurApproachSectionConfig } from '../../types/cms'
import { initFlowApproachMotion, initPinnedApproachScene } from './ourApproachMotion'
import './OurApproachSection.css'

export interface OurApproachSectionProps {
  config?: Partial<OurApproachSectionConfig>
}

interface ApproachCardProps {
  step: ApproachStep
  index: number
}

function ApproachCard({ step, index }: ApproachCardProps) {
  const palette = resolveApproachCardColors(step)
  const cardStyle = {
    '--card-bg': palette.bg,
    '--card-fg': palette.fg,
  } as CSSProperties

  return (
    <div
      className="ap-slot-anchor"
      data-lane={step.desktopLane}
      data-mobile-align={step.mobileAlign}
      data-odd={index % 2 === 1 ? 'true' : undefined}
    >
      <div className="ap-card-scroll">
        <article className="ap-card-surface" style={cardStyle}>
          <div className="ap-card-top">
            <span className="ap-step-num">{step.stepNumber}</span>
            <div className="ap-art-pointer">
              <ApproachGeometricArtwork
                kind={step.artworkKind}
                customMedia={step.customArtwork}
                alt={step.artworkAlt}
                cardTextColor={palette.fg}
              />
            </div>
          </div>

          <div>
            <h3 className="ap-card-title">{step.title}</h3>
            <p className="ap-card-desc">{step.description}</p>
          </div>
        </article>
      </div>
    </div>
  )
}

export function OurApproachSection({ config: rawConfig }: OurApproachSectionProps) {
  const config = useMemo(() => sanitizeOurApproachConfig(rawConfig), [rawConfig])

  const visibleSteps = useMemo(
    () =>
      config.content.steps
        .filter((s) => s.visible)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [config.content.steps],
  )

  const stageRef = useRef<HTMLDivElement>(null)
  const progressFillRef = useRef<HTMLDivElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )
  const [canPinDesktop, setCanPinDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 64rem) and (min-height: 680px)').matches
      : false,
  )
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 47.999rem)').matches
      : false,
  )

  useEffect(() => {
    const motionQ = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pinQ = window.matchMedia('(min-width: 64rem) and (min-height: 680px)')
    const mobileQ = window.matchMedia('(max-width: 47.999rem)')

    const sync = () => {
      setReducedMotion(motionQ.matches)
      setCanPinDesktop(pinQ.matches)
      setIsMobileViewport(mobileQ.matches)
    }
    sync()

    motionQ.addEventListener('change', sync)
    pinQ.addEventListener('change', sync)
    mobileQ.addEventListener('change', sync)
    return () => {
      motionQ.removeEventListener('change', sync)
      pinQ.removeEventListener('change', sync)
      mobileQ.removeEventListener('change', sync)
    }
  }, [])

  const scrollMotionActive =
    config.animation.enabled &&
    config.animation.enableScrollAnimation &&
    !reducedMotion &&
    (!isMobileViewport || config.animation.mobileEnabled)

  const isPinned =
    scrollMotionActive &&
    canPinDesktop &&
    config.animation.enableDesktopPin &&
    visibleSteps.length > 0

  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !scrollMotionActive || visibleSteps.length === 0) return

    let extraCleanup: void | (() => void)
    const ctx = gsap.context(() => {
      if (isPinned) {
        extraCleanup = initPinnedApproachScene(
          stage,
          visibleSteps,
          config,
          progressFillRef.current,
          counterRef.current,
        )
      } else {
        initFlowApproachMotion(
          stage,
          config,
          progressFillRef.current,
          counterRef.current,
          visibleSteps.length,
        )
      }
    }, stage)

    return () => {
      extraCleanup?.()
      ctx.revert()
    }
  }, [scrollMotionActive, isPinned, visibleSteps, config])

  if (
    !config.visible ||
    !config.design.visible ||
    (!config.mobile.visible && isMobileViewport) ||
    (!config.desktop.visible && !isMobileViewport)
  ) {
    return null
  }

  const sectionStyles = {
    '--ap-bg': resolveSafeColor(config.design.backgroundColor, '#08080C'),
    '--ap-heading': resolveSafeColor(config.design.headingColor, '#FFFFFF'),
    '--ap-body': resolveSafeColor(config.design.bodyColor, '#B5B5C2'),
    '--ap-accent': resolveSafeColor(config.design.accentColor, '#DAFF55'),
    '--ap-bg-word-color': resolveSafeColor(config.design.backgroundHeadingColor, '#F0E3F5'),
    '--ap-bg-word-opacity': String(config.design.backgroundHeadingOpacity),
    '--ap-heading-weight': String(config.design.headingWeight),
    '--ap-desktop-display': config.desktop.visible ? 'block' : 'none',
    '--ap-mobile-display': config.mobile.visible ? 'block' : 'none',
    '--ap-desktop-bg-size': `${config.desktop.backgroundHeadingSizePx}px`,
    '--ap-desktop-card-w': `${config.desktop.cardWidthPx}px`,
    '--ap-desktop-card-min-h': `${config.desktop.cardMinHeightPx}px`,
    '--ap-desktop-card-pad': `${config.desktop.cardPaddingPx}px`,
    '--ap-desktop-radius': `${config.design.borderRadiusPx}px`,
    '--ap-desktop-art-size': `${config.design.artworkSizePx}px`,
    '--ap-desktop-pt': `${config.desktop.paddingTop}px`,
    '--ap-desktop-pb': `${config.desktop.paddingBottom}px`,
    '--ap-mobile-bg-size': `${config.mobile.backgroundHeadingSizePx}px`,
    '--ap-mobile-card-pct': String(config.mobile.cardWidthPct),
    '--ap-mobile-card-min-h': `${config.mobile.cardMinHeightPx}px`,
    '--ap-mobile-card-pad': `${config.mobile.cardPaddingPx}px`,
    '--ap-mobile-radius': `${config.mobile.cardBorderRadiusPx}px`,
    '--ap-mobile-card-gap': `${config.mobile.cardGapPx}px`,
    '--ap-mobile-title-size': `${config.mobile.cardTitleSizePx}px`,
    '--ap-mobile-desc-size': `${config.mobile.cardDescSizePx}px`,
    '--ap-mobile-art-size': `${config.mobile.artworkSizePx}px`,
    '--ap-mobile-pt': `${config.mobile.paddingTop}px`,
    '--ap-mobile-pb': `${config.mobile.paddingBottom}px`,
  } as CSSProperties

  return (
    <section
      id={config.id}
      className="ap-section"
      style={sectionStyles}
      aria-labelledby={config.content.introHeading ? 'ap-intro-heading' : undefined}
      aria-label={!config.content.introHeading ? config.content.backgroundHeading : undefined}
      data-gradient={config.design.gradientPreset === 'brand' ? 'brand' : 'none'}
    >
      <div
        ref={stageRef}
        className="ap-stage"
        data-pinned={isPinned ? 'true' : 'false'}
      >
        <div className="ap-aura" aria-hidden="true" />

        {config.design.showGeometricAccents && (
          <div className="ap-geos" aria-hidden="true">
            <div className="ap-geo ap-geo-triangle" />
            <div className="ap-geo ap-geo-circle" />
            <div className="ap-geo ap-geo-semicircle" />
            <div className="ap-geo ap-geo-square" />
          </div>
        )}

        <Container>
          <div className="ap-header-row">
            <div>
              <p className="ap-eyebrow" data-ap-reveal="">
                {config.content.eyebrow}
              </p>
              {config.content.introHeading && (
                <h2 id="ap-intro-heading" className="ap-intro-heading" data-ap-reveal="">
                  {config.content.introHeading}
                </h2>
              )}
              {config.content.description && (<p className="ap-description" data-ap-reveal="">
                {config.content.description}
              </p>)}
            </div>

            {config.design.showProgressIndicator && visibleSteps.length > 0 && (
              <div className="ap-progress-box" data-ap-reveal="" aria-hidden="true">
                <div className="ap-step-counter">
                  <span ref={counterRef} className="!text-white">
                    01
                  </span>{' '}
                  <span>/ {String(visibleSteps.length).padStart(2, '0')}</span>
                </div>
                <div className="ap-progress-track">
                  <div ref={progressFillRef} className="ap-progress-fill" />
                </div>
              </div>
            )}
          </div>
        </Container>

        <div className="ap-monument-wrap" aria-hidden="true">
          <div className="ap-bg-heading">{config.content.backgroundHeading}</div>
        </div>

        {visibleSteps.length > 0 && (
          <div className="ap-cards-container">
            <div className="ap-cards-arena">
              {visibleSteps.map((step, index) => (
                <ApproachCard key={step.id} step={step} index={index} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
