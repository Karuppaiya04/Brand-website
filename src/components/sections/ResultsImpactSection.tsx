import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { gsap } from '../../animation/studio'
import { Container } from '../layout/Layout'
import {
  resolveImpactSectionColors,
  sanitizeResultsImpactConfig,
} from '../../config/sections/resultsImpact.config'
import type { ResultsImpactSectionConfig } from '../../types/cms'
import { ImpactHeading } from './results/ImpactHeading'
import { StatisticCard } from './results/StatisticCard'
import { initResultsImpactMotion } from './results/resultsImpactMotion'
import './ResultsImpactSection.css'

export interface ResultsImpactSectionProps {
  config?: Partial<ResultsImpactSectionConfig>
}

export function ResultsImpactSection({ config: rawConfig }: ResultsImpactSectionProps) {
  const config = useMemo(() => sanitizeResultsImpactConfig(rawConfig), [rawConfig])
  const sectionRef = useRef<HTMLElement>(null)
  const [inViewport, setInViewport] = useState(false)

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

  useEffect(() => {
    const root = sectionRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      ([entry]) => setInViewport(Boolean(entry?.isIntersecting)),
      { threshold: 0.05 },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  const visibleStats = useMemo(
    () =>
      config.content.statistics
        .filter((s) => s.visible)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [config.content.statistics],
  )

  const motionActive =
    config.animation.enabled &&
    !reducedMotion &&
    (!isMobileViewport || config.animation.mobileEnabled)

  useEffect(() => {
    const root = sectionRef.current
    if (!root || !motionActive) return
    const ctx = gsap.context(() => {
      initResultsImpactMotion(root, isMobileViewport, config)
    }, root)
    return () => ctx.revert()
  }, [motionActive, isMobileViewport, config])

  if (
    !config.visible ||
    !config.design.visible ||
    (!config.mobile.visible && isMobileViewport) ||
    (!config.desktop.visible && !isMobileViewport)
  ) {
    return null
  }

  const colors = resolveImpactSectionColors(config.design)

  const sectionStyles = {
    '--ri-bg': colors.bg,
    '--ri-heading': colors.heading,
    '--ri-highlight': colors.highlight,
    '--ri-desc': colors.desc,
    '--ri-border': colors.border,
    '--ri-h-weight': String(config.design.headingWeight),
    '--ri-hover-scale': String(config.animation.hoverScaleIntensity),
    '--ri-desktop-display': config.desktop.visible ? 'block' : 'none',
    '--ri-mobile-display': config.mobile.visible ? 'block' : 'none',
    '--ri-desktop-cols': String(config.desktop.columns),
    '--ri-mobile-cols': String(config.mobile.columns),
    '--ri-desktop-pt': `${config.desktop.paddingTop}px`,
    '--ri-desktop-pb': `${config.desktop.paddingBottom}px`,
    '--ri-desktop-h-size': `${config.desktop.headingSizePx}px`,
    '--ri-desktop-num-size': `${config.desktop.numberSizePx}px`,
    '--ri-desktop-label-size': `${config.desktop.labelSizePx}px`,
    '--ri-desktop-min-h': `${config.desktop.cardMinHeightPx}px`,
    '--ri-desktop-pad': `${config.desktop.cardPaddingPx}px`,
    '--ri-desktop-gap': `${config.desktop.cardGapPx}px`,
    '--ri-desktop-radius': `${config.desktop.borderRadiusPx}px`,
    '--ri-desktop-art-size': `${config.desktop.artworkSizePx}px`,
    '--ri-mobile-pt': `${config.mobile.paddingTop}px`,
    '--ri-mobile-pb': `${config.mobile.paddingBottom}px`,
    '--ri-mobile-h-size': `${config.mobile.headingSizePx}px`,
    '--ri-mobile-num-size': `${config.mobile.numberSizePx}px`,
    '--ri-mobile-label-size': `${config.mobile.labelSizePx}px`,
    '--ri-mobile-min-h': `${config.mobile.cardMinHeightPx}px`,
    '--ri-mobile-pad': `${config.mobile.cardPaddingPx}px`,
    '--ri-mobile-gap': `${config.mobile.cardGapPx}px`,
    '--ri-mobile-radius': `${config.mobile.borderRadiusPx}px`,
    '--ri-mobile-art-size': `${config.mobile.artworkSizePx}px`,
  } as CSSProperties

  return (
    <section
      id={config.id}
      ref={sectionRef}
      className="ri-section"
      style={sectionStyles}
      aria-labelledby={config.content.showHeading ? 'ri-heading' : undefined}
      aria-label={!config.content.showHeading ? 'Agency Results and Impact' : undefined}
      data-gradient={config.design.gradientPreset === 'brand' ? 'brand' : 'none'}
    >
      <div className="ri-aura" aria-hidden="true" />

      <Container>
        <ImpactHeading
          content={config.content}
          align={isMobileViewport ? config.mobile.contentAlign : config.desktop.contentAlign}
        />

        {visibleStats.length > 0 ? (
          <div className="ri-grid">
            {visibleStats.map((item) => (
              <StatisticCard
                key={item.id}
                item={item}
                config={config}
                inViewport={inViewport}
                isMobileViewport={isMobileViewport}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        ) : (
          <div className="ri-fallback-card">
            <h3>{config.content.fallbackHeadline}</h3>
            <p>{config.content.fallbackBody}</p>
          </div>
        )}
      </Container>
    </section>
  )
}
