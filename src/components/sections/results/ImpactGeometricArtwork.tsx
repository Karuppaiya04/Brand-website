import type { ImpactArtworkKind, MediaRef } from '../../../types/cms'

interface ImpactGeometricArtworkProps {
  kind: ImpactArtworkKind
  color: string
  customMedia: MediaRef | null
  alt: string
  animate: boolean
  rotationIntensity: number
}

export function ImpactGeometricArtwork({
  kind,
  color,
  customMedia,
  alt,
  animate,
  rotationIntensity,
}: ImpactGeometricArtworkProps) {
  if (kind === 'custom' && customMedia?.url) {
    return (
      <span
        className="ri-art"
        data-shape="custom"
        data-animate={animate ? 'true' : 'false'}
        aria-hidden={!alt || undefined}
      >
        <img
          src={customMedia.url}
          alt={alt}
          width={customMedia.width}
          height={customMedia.height}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </span>
    )
  }

  const shape = kind === 'custom' ? 'square' : kind

  return (
    <span
      className="ri-art"
      data-shape={shape}
      data-animate={animate ? 'true' : 'false'}
      style={{
        color,
        ['--ri-rot-mult' as string]: String(rotationIntensity),
      }}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={!alt || undefined}
    >
      {shape === 'triangle' && (
        <svg viewBox="0 0 64 64" fill="currentColor">
          <polygon points="18,6 60,44 4,60" />
        </svg>
      )}

      {shape === 'circle' && (
        <svg viewBox="0 0 64 64" fill="currentColor">
          <circle cx="32" cy="32" r="28" />
        </svg>
      )}

      {shape === 'semicircle' && (
        <svg viewBox="0 0 64 64" fill="currentColor">
          <path d="M6,46 A26,26 0 0,1 58,46 Z" />
        </svg>
      )}

      {shape === 'square' && (
        <svg viewBox="0 0 64 64" fill="currentColor">
          <rect x="12" y="12" width="40" height="40" rx="2" transform="rotate(-18 32 32)" />
        </svg>
      )}
    </span>
  )
}
