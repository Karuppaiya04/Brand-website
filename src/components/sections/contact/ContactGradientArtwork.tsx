import type { ContactEnquiryDesignSettings } from '../../../types/cms'

interface ContactGradientArtworkProps {
  showArtworkCanvas: boolean
  showGeometricAccents: boolean
  accentVisibility: ContactEnquiryDesignSettings['accentVisibility']
  showSupportingStatement: boolean
  supportingStatement: string
  gradientAnimated: boolean
  hideOnMobile: boolean
}

export function ContactGradientArtwork({
  showArtworkCanvas,
  showGeometricAccents,
  accentVisibility,
  showSupportingStatement,
  supportingStatement,
  gradientAnimated,
  hideOnMobile,
}: ContactGradientArtworkProps) {
  if (!showArtworkCanvas) return null

  return (
    <div
      className={[
        'ct-artwork-card',
        gradientAnimated ? 'is-gradient-animated' : '',
        hideOnMobile ? 'is-mobile-hidden' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-ct-entrance="artwork"
      data-ct-pointer-stage
    >
      <div className="ct-artwork-gradient" aria-hidden="true" />
      <div className="ct-artwork-grid" aria-hidden="true" />

      {showGeometricAccents && (
        <div className="ct-artwork-shapes" aria-hidden="true">
          {accentVisibility.triangle && (
            <div
              className="ct-geo-shape is-triangle"
              data-ct-geo="triangle"
              data-ct-depth="12"
            >
              <svg viewBox="0 0 64 64" fill="none">
                <polygon points="32,7 58,54 6,54" fill="#F0E3F5" />
              </svg>
            </div>
          )}

          {accentVisibility.circle && (
            <div
              className="ct-geo-shape is-circle"
              data-ct-geo="circle"
              data-ct-depth="-14"
            >
              <svg viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="24" fill="#F67040" />
              </svg>
            </div>
          )}

          {accentVisibility.semicircle && (
            <div
              className="ct-geo-shape is-semicircle"
              data-ct-geo="semicircle"
              data-ct-depth="10"
            >
              <svg viewBox="0 0 64 64" fill="none">
                <path d="M8 44A24 24 0 0 1 56 44Z" fill="#0028BD" />
              </svg>
            </div>
          )}

          {accentVisibility.square && (
            <div
              className="ct-geo-shape is-square"
              data-ct-geo="square"
              data-ct-depth="-16"
            >
              <svg viewBox="0 0 64 64" fill="none">
                <rect
                  x="16"
                  y="16"
                  width="32"
                  height="32"
                  rx="4"
                  transform="rotate(45 32 32)"
                  fill="#DAFF55"
                />
              </svg>
            </div>
          )}
        </div>
      )}

      <div className="ct-artwork-copy">
        {showSupportingStatement && supportingStatement && (
          <p className="ct-supporting-statement">{supportingStatement}</p>
        )}
      </div>
    </div>
  )
}
