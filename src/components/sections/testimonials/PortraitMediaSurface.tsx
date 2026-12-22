import { useState, type CSSProperties } from 'react'
import { resolveTestimonialAccentHex } from '../../../config/sections/testimonials.config'
import type { TestimonialItemConfig } from '../../../types/cms'

interface PortraitMediaSurfaceProps {
  item: TestimonialItemConfig
  variant: 'active' | 'next'
  slotIndex: number
  isPreviewDimmed?: boolean
}

function getInitials(name: string, company: string): string {
  const cleanCompany = company.replace(/\([^)]*\)/g, '').replace(/\d+/g, '').trim()
  const cleanName = name.replace(/\([^)]*\)/g, '').replace(/\d+/g, '').trim()
  const source = cleanCompany || cleanName || 'IC'
  const words = source.split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export function PortraitMediaSurface({
  item,
  variant,
  slotIndex,
  isPreviewDimmed = false,
}: PortraitMediaSurfaceProps) {
  const desktopRef = item.desktopPortrait
  const mobileRef = item.mobilePortrait ?? desktopRef
  const primarySrc = desktopRef?.url || mobileRef?.url || ''
  const mobileSrc = mobileRef?.url || primarySrc
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  const hasValidImage = Boolean(primarySrc) && failedSrc !== primarySrc
  const accentHex = resolveTestimonialAccentHex(item)
  const initials = getInitials(item.clientName, item.companyName)
  const slotBadge = String(slotIndex + 1).padStart(2, '0')
  const altText =
    item.portraitAlt ||
    desktopRef?.alt ||
    `${item.clientName} editorial portrait placeholder`

  return (
    <div
      className={[
        'tm-portrait-surface',
        `is-${variant}`,
        isPreviewDimmed ? 'is-dimmed' : '',
        hasValidImage ? 'has-photo' : 'has-fallback',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ '--tm-item-accent': accentHex } as CSSProperties}
      data-tm-placeholder={item.isPlaceholder ? 'true' : 'false'}
    >
      {hasValidImage ? (
        <div className="tm-portrait-zoom">
          <picture className="tm-picture">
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
              className="tm-portrait-img"
              style={{ objectPosition: item.portraitObjectPosition || '50% 25%' }}
              onError={() => setFailedSrc(primarySrc)}
            />
          </picture>
        </div>
      ) : (
        <div className="tm-portrait-fallback" role="img" aria-label={altText}>
          <div className="tm-fallback-aura" aria-hidden="true" />
          <div className="tm-fallback-grid" aria-hidden="true" />

          <div className="tm-fallback-top">
            <span className="tm-fallback-slot">{slotBadge}</span>
            {variant === 'active' && item.isPlaceholder && (
              <span className="tm-placeholder-pill">Preview Placeholder</span>
            )}
          </div>

          <div className="tm-fallback-center">
            {item.companyLogo?.url ? (
              <img
                src={item.companyLogo.url}
                alt={item.companyLogo.alt || `${item.companyName} logo`}
                className="tm-fallback-logo"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="tm-fallback-monogram" aria-hidden="true">
                <span>{initials}</span>
              </div>
            )}
          </div>

          {variant === 'active' && (
            <div className="tm-fallback-bottom">
              <span className="tm-fallback-name">{item.clientName}</span>
              {item.companyName && (
                <span className="tm-fallback-company">{item.companyName}</span>
              )}
            </div>
          )}
        </div>
      )}

      <div className="tm-portrait-scrim" aria-hidden="true" />
    </div>
  )
}
