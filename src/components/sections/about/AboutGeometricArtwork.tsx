import type { AboutAccentShapeKind } from '../../../types/cms'

interface AboutGeometricArtworkProps {
  kind: AboutAccentShapeKind
  color: string
  className?: string
}

export function AboutGeometricArtwork({
  kind,
  color,
  className = '',
}: AboutGeometricArtworkProps) {
  return (
    <div
      className={`au-geo-item is-${kind} ${className}`.trim()}
      data-au-geo={kind}
      style={{ color }}
      aria-hidden="true"
    >
      {kind === 'triangle' && (
        <svg viewBox="0 0 64 64" fill="none" className="au-geo-svg">
          <polygon points="32,7 58,54 6,54" fill="currentColor" />
        </svg>
      )}
      {kind === 'circle' && (
        <svg viewBox="0 0 64 64" fill="none" className="au-geo-svg">
          <circle cx="32" cy="32" r="24" fill="currentColor" />
        </svg>
      )}
      {kind === 'semicircle' && (
        <svg viewBox="0 0 64 64" fill="none" className="au-geo-svg">
          <path d="M8 44A24 24 0 0 1 56 44Z" fill="currentColor" />
        </svg>
      )}
      {kind === 'square' && (
        <svg viewBox="0 0 64 64" fill="none" className="au-geo-svg">
          <rect
            x="16"
            y="16"
            width="32"
            height="32"
            rx="3"
            transform="rotate(45 32 32)"
            fill="currentColor"
          />
        </svg>
      )}
    </div>
  )
}
