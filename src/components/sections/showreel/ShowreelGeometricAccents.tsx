import type { ShowreelDesignSettings } from '../../../types/cms'

interface ShowreelGeometricAccentsProps {
  visible: boolean
  accents: ShowreelDesignSettings['accentVisibility']
  animate: boolean
}

export function ShowreelGeometricAccents({
  visible,
  accents,
  animate,
}: ShowreelGeometricAccentsProps) {
  if (!visible) return null

  return (
    <div className="sr-geos" data-animate={animate ? 'true' : 'false'} aria-hidden="true">
      {accents.triangle && (
        <div className="sr-geo sr-geo-triangle" data-parallax-y="-16">
          <svg viewBox="0 0 64 64" fill="currentColor">
            <polygon points="18,6 60,42 4,60" />
          </svg>
        </div>
      )}

      {accents.circle && (
        <div className="sr-geo sr-geo-circle" data-parallax-y="14">
          <svg viewBox="0 0 64 64" fill="currentColor">
            <circle cx="32" cy="32" r="28" />
          </svg>
        </div>
      )}

      {accents.semicircle && (
        <div className="sr-geo sr-geo-semicircle" data-parallax-y="-12">
          <svg viewBox="0 0 64 64" fill="currentColor">
            <path d="M6,44 A26,26 0 0,1 58,44 Z" />
          </svg>
        </div>
      )}

      {accents.square && (
        <div className="sr-geo sr-geo-square" data-parallax-y="18">
          <svg viewBox="0 0 64 64" fill="currentColor">
            <rect x="12" y="12" width="40" height="40" rx="2" transform="rotate(-18 32 32)" />
          </svg>
        </div>
      )}
    </div>
  )
}
