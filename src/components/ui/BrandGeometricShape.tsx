import type { GeometricSeparatorShape, MediaRef } from '../../types/cms'

interface BrandGeometricShapeProps {
  shape: GeometricSeparatorShape
  color?: string
  customMedia?: MediaRef | null
  animate?: boolean
}

const DEFAULT_SHAPE_COLORS: Record<Exclude<GeometricSeparatorShape, 'custom'>, string> = {
  triangle: '#F0E3F5',
  circle: '#F67040',
  semicircle: '#0028BD',
  square: '#DAFF55',
}

export function BrandGeometricShape({
  shape,
  color,
  customMedia,
  animate = true,
}: BrandGeometricShapeProps) {
  if (shape === 'custom' && customMedia?.url) {
    return (
      <span className="tm-sep" data-shape="custom" data-animate={animate ? 'true' : 'false'} aria-hidden="true">
        <img
          src={customMedia.url}
          alt=""
          width={customMedia.width}
          height={customMedia.height}
          loading="lazy"
          decoding="async"
        />
      </span>
    )
  }

  const resolvedShape = shape === 'custom' ? 'square' : shape
  const fill = color ?? DEFAULT_SHAPE_COLORS[resolvedShape]

  return (
    <span
      className="tm-sep"
      data-shape={resolvedShape}
      data-animate={animate ? 'true' : 'false'}
      style={{ color: fill }}
      aria-hidden="true"
    >
      {resolvedShape === 'triangle' && (
        <svg viewBox="0 0 64 64" fill="currentColor">
          <polygon points="18,6 60,42 4,60" />
        </svg>
      )}
      {resolvedShape === 'circle' && (
        <svg viewBox="0 0 64 64" fill="currentColor">
          <circle cx="32" cy="32" r="28" />
        </svg>
      )}
      {resolvedShape === 'semicircle' && (
        <svg viewBox="0 0 64 64" fill="currentColor">
          <path d="M6,44 A26,26 0 0,1 58,44 Z" />
        </svg>
      )}
      {resolvedShape === 'square' && (
        <svg viewBox="0 0 64 64" fill="currentColor">
          <rect x="12" y="12" width="40" height="40" rx="2" transform="rotate(-18 32 32)" />
        </svg>
      )}
    </span>
  )
}
