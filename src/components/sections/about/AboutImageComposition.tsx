import type {
  AboutGeometricAccentItem,
  AboutImageConfig,
  AspectRatioPreset,
} from '../../../types/cms'
import { AboutCreativeImage } from './AboutCreativeImage'
import { AboutGeometricArtwork } from './AboutGeometricArtwork'

interface AboutImageCompositionProps {
  primaryImage: AboutImageConfig
  secondaryImage: AboutImageConfig
  showSecondaryDesktop: boolean
  showSecondaryMobile: boolean
  primaryAspectDesktop: AspectRatioPreset
  primaryAspectMobile: AspectRatioPreset
  secondaryAspectDesktop: AspectRatioPreset
  secondaryAspectMobile: AspectRatioPreset
  mediaAccent: AboutGeometricAccentItem | null
  accentColor: string
}

export function AboutImageComposition({
  primaryImage,
  secondaryImage,
  showSecondaryDesktop,
  showSecondaryMobile,
  primaryAspectDesktop,
  primaryAspectMobile,
  secondaryAspectDesktop,
  secondaryAspectMobile,
  mediaAccent,
  accentColor,
}: AboutImageCompositionProps) {
  const showSecondaryAny =
    secondaryImage.enabled && (showSecondaryDesktop || showSecondaryMobile)

  const secondaryVisibilityClass = [
    'au-secondary-slot',
    showSecondaryDesktop ? 'is-desktop-visible' : 'is-desktop-hidden',
    showSecondaryMobile ? 'is-mobile-visible' : 'is-mobile-hidden',
  ].join(' ')

  return (
    <div className="au-image-composition">
      <div className="au-primary-slot">
        <AboutCreativeImage
          image={primaryImage}
          variant="primary"
          aspectRatioDesktop={primaryAspectDesktop}
          aspectRatioMobile={primaryAspectMobile}
          fallbackTitle="Studio Collaboration"
        />
        {mediaAccent && (
          <div className="au-media-accent-slot" aria-hidden="true">
            <AboutGeometricArtwork kind={mediaAccent.kind} color={accentColor} />
          </div>
        )}
      </div>

      {showSecondaryAny && (
        <div className={secondaryVisibilityClass}>
          <AboutCreativeImage
            image={secondaryImage}
            variant="secondary"
            aspectRatioDesktop={secondaryAspectDesktop}
            aspectRatioMobile={secondaryAspectMobile}
            fallbackTitle="Craft & Direction"
          />
        </div>
      )}
    </div>
  )
}
