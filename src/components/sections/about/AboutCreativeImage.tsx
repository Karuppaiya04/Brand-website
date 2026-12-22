import { useState } from 'react'
import type { AboutImageConfig, AspectRatioPreset } from '../../../types/cms'

interface AboutCreativeImageProps {
  image: AboutImageConfig
  variant: 'primary' | 'secondary'
  aspectRatioDesktop: AspectRatioPreset
  aspectRatioMobile: AspectRatioPreset
  fallbackTitle: string
}

const ASPECT_RATIO_VALUES: Record<AspectRatioPreset, string> = {
  auto: '4 / 3',
  '1/1': '1 / 1',
  '4/3': '4 / 3',
  '16/9': '16 / 9',
  '4/5': '4 / 5',
  '3/2': '3 / 2',
}

export function AboutCreativeImage({
  image,
  variant,
  aspectRatioDesktop,
  aspectRatioMobile,
  fallbackTitle,
}: AboutCreativeImageProps) {
  const [hasError, setHasError] = useState(false)

  if (!image.enabled) return null

  const desktopRef = image.desktop
  const mobileRef = image.mobile ?? desktopRef
  const primarySrc = desktopRef?.url || mobileRef?.url || ''
  const mobileSrc = mobileRef?.url || primarySrc
  const altText =
    desktopRef?.alt || mobileRef?.alt || `${fallbackTitle} creative studio visual`
  const showFallback = !primarySrc || hasError

  const desktopAspect =
    aspectRatioDesktop === 'auto'
      ? variant === 'secondary'
        ? '4 / 5'
        : '4 / 3'
      : ASPECT_RATIO_VALUES[aspectRatioDesktop]

  const mobileAspect =
    aspectRatioMobile === 'auto'
      ? variant === 'secondary'
        ? '4 / 5'
        : '4 / 3'
      : ASPECT_RATIO_VALUES[aspectRatioMobile]

  return (
    <div
      className={`au-image-frame is-${variant}`}
      style={
        {
          '--au-aspect-desktop': desktopAspect,
          '--au-aspect-mobile': mobileAspect,
        } as React.CSSProperties
      }
      data-au-placeholder={image.isPlaceholder ? 'true' : 'false'}
    >
      <div className="au-image-reveal" data-au-image-reveal={variant}>
        <div className="au-parallax-layer" data-au-parallax={variant}>
          <div className="au-image-scale" data-au-image-scale={variant}>
            {showFallback ? (
              <div className="au-image-fallback" role="img" aria-label={altText}>
                <span className="au-image-fallback-mark" aria-hidden="true" />
                <span className="au-image-fallback-title">{fallbackTitle}</span>
                <span className="au-image-fallback-caption">
                  Creative Media Studio Visual
                </span>
              </div>
            ) : (
              <picture className="au-picture">
                {mobileSrc && mobileSrc !== primarySrc && (
                  <source media="(max-width: 767px)" srcSet={mobileSrc} />
                )}
                <img
                  src={primarySrc}
                  alt={altText}
                  width={desktopRef?.width}
                  height={desktopRef?.height}
                  loading="lazy"
                  decoding="async"
                  className="au-img"
                  style={{ objectPosition: image.objectPosition || '50% 50%' }}
                  onError={() => setHasError(true)}
                />
              </picture>
            )}
          </div>
        </div>
        <div className="au-image-scrim" aria-hidden="true" />
      </div>
    </div>
  )
}
