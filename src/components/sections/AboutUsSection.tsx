import { useEffect, useRef, type CSSProperties } from 'react'
import {
  aboutUsConfig,
  resolveConcreteHex,
  sanitizeAboutUsConfig,
} from '../../config/sections/aboutUs.config'
import { resolveSafeColor } from '../../config/sections/trustedBrands.config'
import type { AboutUsSectionConfig } from '../../types/cms'
import { AboutContent } from './about/AboutContent'
import { AboutCTA } from './about/AboutCTA'
import { AboutEditorialHeading } from './about/AboutEditorialHeading'
import { AboutGeometricArtwork } from './about/AboutGeometricArtwork'
import { AboutImageComposition } from './about/AboutImageComposition'
import { initAboutUsMotion } from './about/aboutUsMotion'
import { CreativeDisciplinesStatement } from './about/CreativeDisciplinesStatement'
import './AboutUsSection.css'

interface AboutUsSectionProps {
  config?: AboutUsSectionConfig
}

function getMobileOrderMap(order: AboutUsSectionConfig['mobile']['blockOrder']) {
  const map: Record<string, number> = {
    heading: 0,
    statement: 1,
    images: 2,
    description: 3,
    disciplines: 4,
    cta: 5,
  }
  order.forEach((key, idx) => {
    map[key] = idx
  })
  return map
}

export function AboutUsSection({ config = aboutUsConfig }: AboutUsSectionProps) {
  const safeConfig = sanitizeAboutUsConfig(config)
  const { content, design, desktop, mobile, animation } = safeConfig
  const sectionRef = useRef<HTMLElement>(null)

  const bgColor = resolveSafeColor(design.backgroundColor, '#08080C')
  const headingColor = resolveSafeColor(design.headingColor, '#FFFFFF')
  const bodyColor = resolveSafeColor(design.bodyColor, '#FFFFFF')
  const highlightColor = resolveSafeColor(design.highlightColor, '#DAFF55')
  const mutedTextColor = resolveSafeColor(design.mutedTextColor, '#B5B5C2')
  const motionHighlightHex = resolveConcreteHex(design.highlightColor, '#DAFF55')
  const motionBrightHex = resolveConcreteHex(design.bodyColor, '#FFFFFF')
  const motionMutedHex = resolveConcreteHex(design.mutedTextColor, '#B5B5C2')
  const buttonBgColor = resolveSafeColor(design.buttonBgColor, '#DAFF55')
  const buttonTextColor = resolveSafeColor(design.buttonTextColor, '#08080C')
  const borderColor = resolveSafeColor(design.borderColor, 'rgba(255, 255, 255, 0.1)')
  const imageBgColor = resolveSafeColor(design.imageFrameBgColor, '#101018')

  useEffect(() => {
    const root = sectionRef.current
    if (!root || !safeConfig.visible || !design.visible) return

    const cleanup = initAboutUsMotion({
      root,
      animation,
      colors: {
        highlight: motionHighlightHex,
        bright: motionBrightHex,
        muted: motionMutedHex,
      },
    })

    return cleanup
  }, [
    safeConfig.visible,
    design.visible,
    animation,
    motionHighlightHex,
    motionBrightHex,
    motionMutedHex,
  ])

  if (!safeConfig.visible || !design.visible) return null

  const mobileOrders = getMobileOrderMap(mobile.blockOrder)

  const enabledAccents = design.showGeometricAccents
    ? content.geometricAccents.filter(
        (accent) => accent.enabled && design.accentVisibility[accent.kind],
      )
    : []

  const topRightAccent =
    enabledAccents.find((a) => a.placement === 'top-right') ?? null
  const mediaCornerAccent =
    enabledAccents.find((a) => a.placement === 'media-corner') ?? null
  const statementAccent =
    enabledAccents.find((a) => a.placement === 'statement-edge') ?? null
  const bottomRightAccent =
    enabledAccents.find((a) => a.placement === 'bottom-right') ?? null

  const sectionVars = {
    '--au-bg': bgColor,
    '--au-text': bodyColor,
    '--au-heading-color': headingColor,
    '--au-highlight-color': highlightColor,
    '--au-muted-text': mutedTextColor,
    '--au-button-bg': buttonBgColor,
    '--au-button-text': buttonTextColor,
    '--au-border': borderColor,
    '--au-image-bg': imageBgColor,
    '--au-heading-weight': String(design.headingWeight),
    '--au-body-weight': String(design.bodyWeight),
    '--au-heading-desktop': String(desktop.headingSizePx),
    '--au-heading-lh-desktop': String(desktop.headingLineHeight),
    '--au-heading-align-desktop': desktop.headingAlign,
    '--au-statement-desktop': String(desktop.statementSizePx),
    '--au-desc-desktop': String(desktop.descriptionSizePx),
    '--au-number-desktop': String(desktop.disciplinesNumberSizePx),
    '--au-pad-top-desktop': `${desktop.paddingTop}px`,
    '--au-pad-bottom-desktop': `${desktop.paddingBottom}px`,
    '--au-pad-x-desktop': `${desktop.paddingX}px`,
    '--au-gap-desktop': `${desktop.contentGapPx}px`,
    '--au-radius-desktop': `${design.borderRadiusPx}px`,
    '--au-artwork-desktop': `${desktop.artworkSizePx}px`,
    '--au-heading-mobile': String(mobile.headingSizePx),
    '--au-heading-lh-mobile': String(mobile.headingLineHeight),
    '--au-heading-align-mobile': mobile.headingAlign,
    '--au-statement-mobile': String(mobile.statementSizePx),
    '--au-desc-mobile': String(mobile.descriptionSizePx),
    '--au-number-mobile': String(mobile.disciplinesNumberSizePx),
    '--au-pad-top-mobile': `${mobile.paddingTop}px`,
    '--au-pad-bottom-mobile': `${mobile.paddingBottom}px`,
    '--au-pad-x-mobile': `${mobile.paddingX}px`,
    '--au-gap-mobile': `${mobile.contentGapPx}px`,
    '--au-radius-mobile': `${design.borderRadiusPx}px`,
    '--au-artwork-mobile': `${mobile.artworkSizePx}px`,
    '--au-order-heading': String(mobileOrders.heading),
    '--au-order-statement': String(mobileOrders.statement),
    '--au-order-images': String(mobileOrders.images),
    '--au-order-description': String(mobileOrders.description),
    '--au-order-disciplines': String(mobileOrders.disciplines),
    '--au-order-cta': String(mobileOrders.cta),
  } as CSSProperties

  return (
    <section
      id={safeConfig.id}
      ref={sectionRef}
      className={[
        'au-section',
        desktop.visible ? 'au-desktop-visible' : 'au-desktop-hidden',
        mobile.visible ? 'au-mobile-visible' : 'au-mobile-hidden',
      ].join(' ')}
      style={sectionVars}
      aria-labelledby="about-us-heading"
    >
      <div className="au-container">
        <div
          className="au-editorial-flow"
          data-image-layout={desktop.imageLayout}
        >
          {content.showHeading && (
            <div className="au-block-heading">
              <AboutEditorialHeading lines={content.headingLines} />
            </div>
          )}

          {topRightAccent && (
            <div className="au-block-top-accent" aria-hidden="true">
              <AboutGeometricArtwork
                kind={topRightAccent.kind}
                color={resolveSafeColor(topRightAccent.color, '#F0E3F5')}
              />
            </div>
          )}

          <div className="au-block-images">
            <AboutImageComposition
              primaryImage={content.primaryImage}
              secondaryImage={content.secondaryImage}
              showSecondaryDesktop={desktop.showSecondaryImage}
              showSecondaryMobile={mobile.showSecondaryImage}
              primaryAspectDesktop={desktop.imageAspectRatio}
              primaryAspectMobile={mobile.imageAspectRatio}
              secondaryAspectDesktop={desktop.secondaryImageAspectRatio}
              secondaryAspectMobile={mobile.secondaryImageAspectRatio}
              mediaAccent={mediaCornerAccent}
              accentColor={
                mediaCornerAccent
                  ? resolveSafeColor(mediaCornerAccent.color, '#F67040')
                  : '#F67040'
              }
            />
          </div>

          <div className="au-block-statement">
            <AboutContent
              showPrimaryStatement={content.showPrimaryStatement}
              primaryStatement={content.primaryStatement}
              contentBlocks={content.contentBlocks}
              part="statement"
            />
          </div>

          <div className="au-block-description">
            <AboutContent
              showPrimaryStatement={content.showPrimaryStatement}
              primaryStatement={content.primaryStatement}
              contentBlocks={content.contentBlocks}
              part="description"
            />
            {statementAccent && (
              <div className="au-statement-accent-slot" aria-hidden="true">
                <AboutGeometricArtwork
                  kind={statementAccent.kind}
                  color={resolveSafeColor(statementAccent.color, '#0028BD')}
                />
              </div>
            )}
          </div>

          <div className="au-block-bottom">
            <div className="au-block-disciplines">
              <CreativeDisciplinesStatement
                enabled={content.showDisciplinesBlock}
                countOverride={content.disciplinesCountOverride}
                supportingStatement={content.supportingStatement}
                showDisciplinesList={content.showDisciplinesList}
                disciplines={content.disciplines}
              />
            </div>

            <div className="au-block-cta">
              <AboutCTA
                primaryCta={content.primaryCta}
                secondaryCta={content.secondaryCta}
              />
              {bottomRightAccent && (
                <div className="au-bottom-accent-slot" aria-hidden="true">
                  <AboutGeometricArtwork
                    kind={bottomRightAccent.kind}
                    color={resolveSafeColor(bottomRightAccent.color, '#DAFF55')}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
