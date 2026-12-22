import type { CSSProperties } from 'react'
import { resolveImpactCardColors } from '../../../config/sections/resultsImpact.config'
import type { ImpactStatisticItem, ResultsImpactSectionConfig } from '../../../types/cms'
import { AnimatedCounter } from './AnimatedCounter'
import { ImpactGeometricArtwork } from './ImpactGeometricArtwork'
import { RollingNumber } from './RollingNumber'

interface StatisticCardProps {
  item: ImpactStatisticItem
  config: ResultsImpactSectionConfig
  inViewport: boolean
  isMobileViewport: boolean
  reducedMotion: boolean
}

export function StatisticCard({
  item,
  config,
  inViewport,
  isMobileViewport,
  reducedMotion,
}: StatisticCardProps) {
  const palette = resolveImpactCardColors(item)
  const anim = config.animation
  const hasVerifiedMetric =
    item.verified && item.showNumericValue && item.numericValue !== null && Number.isFinite(item.numericValue)

  const counterDuration = item.animationDurationSec || anim.counterDurationSec
  const counterActive =
    anim.enabled &&
    anim.enableCounterAnimation &&
    (!isMobileViewport || anim.mobileEnabled) &&
    !reducedMotion

  const showArtwork =
    config.design.showGeometricAccents && (!isMobileViewport || config.mobile.showArtwork)

  const cardStyle = {
    '--ri-card-bg': palette.bg,
    '--ri-card-fg': palette.fg,
    '--ri-desktop-span': String(item.desktopSpan),
    '--ri-mobile-span': String(item.mobileSpan),
  } as CSSProperties

  return (
    <article
      className="ri-card"
      style={cardStyle}
      data-hover={anim.enableHoverAnimation && !reducedMotion ? 'true' : 'false'}
      data-verified={hasVerifiedMetric ? 'true' : 'false'}
    >
      <div className="ri-card-top">
        <div className="ri-card-main">
          {hasVerifiedMetric && item.numericValue !== null ? (
            item.animationMode === 'rolling' ? (
              <RollingNumber
                item={item}
                value={item.numericValue}
                durationSec={counterDuration}
                ease={anim.counterEase}
                replayOnScroll={anim.replayOnScroll}
                enabled={counterActive}
                reducedMotion={reducedMotion}
              />
            ) : (
              <AnimatedCounter
                item={item}
                value={item.numericValue}
                startValue={item.startValue ?? anim.counterStartValue}
                durationSec={counterDuration}
                ease={anim.counterEase}
                mode={item.animationMode}
                replayOnScroll={anim.replayOnScroll}
                enabled={counterActive}
                reducedMotion={reducedMotion}
              />
            )
          ) : (
            <h3 className="ri-qual-title">{item.qualitativeTitle || item.label}</h3>
          )}
        </div>

        {showArtwork && (
          <ImpactGeometricArtwork
            kind={item.artworkKind}
            color={palette.art}
            customMedia={item.customArtwork}
            alt={item.artworkAlt}
            animate={
              anim.enabled &&
              anim.enableGeometricAnimation &&
              inViewport &&
              !reducedMotion &&
              (!isMobileViewport || anim.mobileEnabled)
            }
            rotationIntensity={anim.geometricRotationIntensity}
          />
        )}
      </div>

      <div className="ri-card-bottom">
        {hasVerifiedMetric ? (
          <>
            <p className="ri-label">{item.label}</p>
            {item.description && <p className="ri-card-desc">{item.description}</p>}
          </>
        ) : (
          <p className="ri-card-desc">{item.qualitativeDescription || item.description}</p>
        )}
      </div>
    </article>
  )
}
