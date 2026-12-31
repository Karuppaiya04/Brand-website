import type { ApproachArtworkKind, MediaRef } from '../../types/cms'

interface ApproachGeometricArtworkProps {
  kind: ApproachArtworkKind
  customMedia: MediaRef | null
  alt: string
  cardTextColor: string
}

export function ApproachGeometricArtwork({
  kind,
  customMedia,
  alt,
  cardTextColor,
}: ApproachGeometricArtworkProps) {
  if (kind === 'custom' && customMedia?.url) {
    return (
      <img
        className="ap-art-img"
        src={customMedia.url}
        alt={alt}
        width={customMedia.width}
        height={customMedia.height}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    )
  }

  const normalized = cardTextColor.trim().toLowerCase()
  const isDarkText =
    normalized === '#08080c' ||
    normalized === '#0801a6' ||
    cardTextColor === 'var(--color-ink)' ||
    cardTextColor === 'var(--color-deep)'
  const accentStroke = isDarkText ? '#0232F8' : '#FFFFFF'
  const secondaryFill = isDarkText ? '#0801A6' : '#DCE4FF'

  return (
    <svg
      className="ap-art-svg"
      viewBox="0 0 64 64"
      fill="none"
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={!alt || undefined}
    >
      {kind === 'triangle' && (
        <>
          <polygon points="32,8 58,52 6,52" stroke={accentStroke} strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="32,22 45,45 19,45" fill={accentStroke} fillOpacity="0.88" />
        </>
      )}

      {kind === 'orbital' && (
        <>
          <circle cx="32" cy="32" r="22" stroke={secondaryFill} strokeWidth="2.5" strokeOpacity="0.45" />
          <ellipse
            cx="32"
            cy="32"
            rx="24"
            ry="11"
            transform="rotate(-28 32 32)"
            stroke={accentStroke}
            strokeWidth="3.2"
          />
          <circle cx="32" cy="32" r="6" fill={accentStroke} />
        </>
      )}

      {kind === 'prism' && (
        <>
          <rect
            x="14"
            y="14"
            width="36"
            height="36"
            rx="6"
            transform="rotate(-14 32 32)"
            stroke={accentStroke}
            strokeWidth="3.5"
          />
          <polygon points="27,23 43,32 27,41" fill={secondaryFill} />
        </>
      )}

      {kind === 'reticle' && (
        <>
          <circle cx="32" cy="32" r="21" stroke={secondaryFill} strokeWidth="3" />
          <path d="M32 6V16M32 48V58M6 32H16M48 32H58" stroke={secondaryFill} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="25" y="25" width="14" height="14" transform="rotate(45 32 32)" fill="#FFFFFF" />
        </>
      )}

      {kind === 'growth' && (
        <>
          <path
            d="M10 46A22 22 0 0 1 54 46"
            stroke={secondaryFill}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M18 46L30 33L38 39L52 20"
            stroke="#FFFFFF"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="52" cy="20" r="4.5" fill="#FFFFFF" />
        </>
      )}
    </svg>
  )
}
