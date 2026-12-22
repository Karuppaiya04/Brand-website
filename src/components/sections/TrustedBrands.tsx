import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Pause, Play } from 'lucide-react'
import {
  resolveSafeColor,
  sanitizeTrustedBrandsConfig,
} from '../../config/sections/trustedBrands.config'
import type { TrustedBrandLogoItem, TrustedBrandsSectionConfig } from '../../types/cms'
import './TrustedBrands.css'

export interface TrustedBrandsProps {
  config?: Partial<TrustedBrandsSectionConfig>
}

interface LogoItemProps {
  brand: TrustedBrandLogoItem
  decorative: boolean
}

function BrandLogoItem({ brand, decorative }: LogoItemProps) {
  const imageNode = (
    <img
      className="tb-logo"
      src={brand.image.url}
      alt={decorative ? '' : brand.altText}
      width={brand.image.width}
      height={brand.image.height}
      loading="eager"
      decoding="async"
      draggable={false}
    />
  )

  return (
    <li className="tb-slot" aria-hidden={decorative || undefined}>
      {brand.websiteUrl ? (
        <a
          className="tb-item"
          href={brand.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={decorative ? -1 : undefined}
          aria-label={decorative ? undefined : `${brand.brandName} website`}
        >
          {imageNode}
        </a>
      ) : (
        <div className="tb-item">{imageNode}</div>
      )}
    </li>
  )
}

export function TrustedBrands({ config: rawConfig }: TrustedBrandsProps) {
  const config = useMemo(() => sanitizeTrustedBrandsConfig(rawConfig), [rawConfig])
  const visibleLogos = useMemo(() => {
    const enabled = config.content.logos
      .filter((logo) => logo.visible && Boolean(logo.image?.url))
      .sort((a, b) => a.displayOrder - b.displayOrder)
    const approved = enabled.filter((logo) => !logo.isPlaceholder)
    return approved.length > 0 ? approved : enabled
  }, [config.content.logos])

  const stageRef = useRef<HTMLDivElement>(null)
  const sampleCopyRef = useRef<HTMLUListElement>(null)

  const [copiesPerHalf, setCopiesPerHalf] = useState(2)
  const [durationSec, setDurationSec] = useState(config.animation.marqueeSpeedSec)
  const [userPaused, setUserPaused] = useState(false)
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
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobileQuery = window.matchMedia('(max-width: 47.999rem)')

    const syncPreferences = () => {
      setReducedMotion(motionQuery.matches)
      setIsMobileViewport(mobileQuery.matches)
    }

    syncPreferences()
    motionQuery.addEventListener('change', syncPreferences)
    mobileQuery.addEventListener('change', syncPreferences)
    return () => {
      motionQuery.removeEventListener('change', syncPreferences)
      mobileQuery.removeEventListener('change', syncPreferences)
    }
  }, [])

  const shouldAnimate =
    config.animation.enabled &&
    !reducedMotion &&
    (!isMobileViewport || config.animation.mobileEnabled)

  useEffect(() => {
    const stage = stageRef.current
    const sample = sampleCopyRef.current
    if (!stage || !sample || !shouldAnimate || visibleLogos.length === 0) return

    const recalculate = () => {
      const viewportWidth = stage.getBoundingClientRect().width
      const copyWidth = sample.getBoundingClientRect().width
      if (!viewportWidth || !copyWidth) return

      const gap = isMobileViewport ? config.mobile.logoGapPx : config.desktop.logoGapPx
      const singleUnitSpan = copyWidth + gap
      const neededCopies = Math.max(1, Math.ceil((viewportWidth + gap) / singleUnitSpan))
      const halfSpan = neededCopies * singleUnitSpan
      const normalizedDuration = Math.max(
        8,
        Number(((halfSpan / 1440) * config.animation.marqueeSpeedSec).toFixed(2)),
      )

      setCopiesPerHalf((prev) => (prev === neededCopies ? prev : neededCopies))
      setDurationSec((prev) => (prev === normalizedDuration ? prev : normalizedDuration))
    }

    recalculate()
    const observer = new ResizeObserver(recalculate)
    observer.observe(stage)
    observer.observe(sample)
    return () => observer.disconnect()
  }, [
    shouldAnimate,
    visibleLogos,
    isMobileViewport,
    config.mobile.logoGapPx,
    config.desktop.logoGapPx,
    config.desktop.logoHeightPx,
    config.mobile.logoHeightPx,
    config.animation.marqueeSpeedSec,
  ])

  if (!config.visible || !config.design.visible || visibleLogos.length === 0) {
    return null
  }

  const sectionStyles = {
    '--tb-bg': resolveSafeColor(config.design.backgroundColor, '#08080C'),
    '--tb-logo-opacity': String(config.design.logoOpacity),
    '--tb-hover-scale': String(config.animation.hoverScale),
    '--tb-edge-fade': `${config.design.edgeFadeWidthPct}%`,
    '--tb-duration': `${durationSec}s`,
    '--tb-direction': config.animation.marqueeDirection === 'right' ? 'reverse' : 'normal',
    '--tb-desktop-display': config.desktop.visible ? 'block' : 'none',
    '--tb-mobile-display': config.mobile.visible ? 'block' : 'none',
    '--tb-desktop-h': `${config.desktop.logoHeightPx}px`,
    '--tb-desktop-gap': `${config.desktop.logoGapPx}px`,
    '--tb-desktop-pt': `${config.desktop.paddingTopPx}px`,
    '--tb-desktop-pb': `${config.desktop.paddingBottomPx}px`,
    '--tb-desktop-px': `${config.desktop.paddingXPx}px`,
    '--tb-mobile-h': `${config.mobile.logoHeightPx}px`,
    '--tb-mobile-gap': `${config.mobile.logoGapPx}px`,
    '--tb-mobile-pt': `${config.mobile.paddingTopPx}px`,
    '--tb-mobile-pb': `${config.mobile.paddingBottomPx}px`,
    '--tb-mobile-px': `${config.mobile.paddingXPx}px`,
  } as CSSProperties

  const copyIndexes = Array.from({ length: copiesPerHalf }, (_, index) => index)

  return (
    <section
      id={config.id}
      className="tb-section"
      style={sectionStyles}
      aria-label={config.content.ariaLabel}
      data-edge-fade={config.design.edgeFadeEnabled ? 'true' : 'false'}
      data-has-control={config.animation.showPlayPauseControl ? 'true' : 'false'}
      data-hover-treatment={config.design.hoverColorTreatment}
      data-pause-hover={config.animation.pauseOnHover ? 'true' : 'false'}
      data-pause-focus={config.animation.pauseOnFocus ? 'true' : 'false'}
      data-user-paused={userPaused ? 'true' : 'false'}
    >
      <div className="tb-stage" ref={stageRef}>
        {shouldAnimate ? (
          <>
            <div
              className="tb-viewport"
              role="region"
              aria-label={config.content.ariaLabel}
              tabIndex={config.animation.pauseOnFocus ? 0 : undefined}
            >
              <div className="tb-track">
                {[0, 1].map((halfIndex) => (
                  <div
                    key={halfIndex}
                    className="tb-half"
                    aria-hidden={halfIndex === 1 || undefined}
                  >
                    {copyIndexes.map((copyIndex) => {
                      const isPrimaryCopy = halfIndex === 0 && copyIndex === 0
                      return (
                        <ul
                          key={copyIndex}
                          ref={isPrimaryCopy ? sampleCopyRef : undefined}
                          className="tb-copy"
                          aria-hidden={!isPrimaryCopy || undefined}
                        >
                          {visibleLogos.map((brand) => (
                            <BrandLogoItem
                              key={`${halfIndex}-${copyIndex}-${brand.id}`}
                              brand={brand}
                              decorative={!isPrimaryCopy}
                            />
                          ))}
                        </ul>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>

            {config.animation.showPlayPauseControl && (
              <button
                type="button"
                className="tb-toggle"
                aria-pressed={userPaused}
                aria-label={
                  userPaused ? 'Play client logo carousel' : 'Pause client logo carousel'
                }
                title={userPaused ? 'Play logo carousel' : 'Pause logo carousel'}
                onClick={() => setUserPaused((paused) => !paused)}
              >
                <span>
                  {userPaused ? (
                    <Play size={13} fill="currentColor" aria-hidden="true" />
                  ) : (
                    <Pause size={13} fill="currentColor" aria-hidden="true" />
                  )}
                </span>
              </button>
            )}
          </>
        ) : (
          <ul className="tb-static-list">
            {visibleLogos.map((brand) => (
              <BrandLogoItem key={brand.id} brand={brand} decorative={false} />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
