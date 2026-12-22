import { useState } from 'react'
import { Clapperboard, Play } from 'lucide-react'
import type { ShowreelMontageItem } from '../../../types/cms'

interface VerticalReelCardProps {
  item: ShowreelMontageItem
  index: number
  isMobile: boolean
  reducedMotion: boolean
  enablePreviewHover: boolean
  objectPosition: string
  onPlay: (item: ShowreelMontageItem, trigger: HTMLButtonElement) => void
}

export function VerticalReelCard({
  item,
  index,
  isMobile,
  reducedMotion,
  enablePreviewHover,
  objectPosition,
  onPlay,
}: VerticalReelCardProps) {
  const [hovered, setHovered] = useState(false)
  const poster = isMobile && item.mobileMedia?.url ? item.mobileMedia : item.desktopMedia
  const canHoverVideo =
    enablePreviewHover &&
    !reducedMotion &&
    !isMobile &&
    Boolean(item.videoUrl) &&
    item.videoProvider !== 'youtube' &&
    item.videoProvider !== 'vimeo'

  return (
    <article className="sr-reel-card" data-accent-index={index % 4}>
      <button
        type="button"
        className="sr-reel-trigger"
        aria-label={`Play ${item.title}`}
        onClick={(e) => onPlay(item, e.currentTarget)}
        onPointerEnter={() => {
          if (canHoverVideo) setHovered(true)
        }}
        onPointerLeave={() => {
          if (hovered) setHovered(false)
        }}
      >
        <div className="sr-reel-frame">
          <img
            className="sr-reel-poster"
            src={poster.url}
            alt={poster.alt}
            width={poster.width}
            height={poster.height}
            loading="lazy"
            decoding="async"
            style={{ objectPosition }}
          />

          {hovered && canHoverVideo && item.videoUrl && (
            <video
              className="sr-reel-video"
              src={item.videoUrl}
              poster={poster.url}
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
            />
          )}

          <div className="sr-reel-scrim" aria-hidden="true" />
          <span className="sr-reel-play-badge" aria-hidden="true">
            <Play size={14} fill="currentColor" />
          </span>
        </div>

        <div className="sr-reel-meta">
          <h3 className="sr-reel-title">{item.title}</h3>
          {item.subtitle && <p className="sr-reel-sub">{item.subtitle}</p>}
          <p className="sr-reel-action">
            <Clapperboard size={13} aria-hidden="true" />
            <span>{item.actionLabel || 'Watch reel'}</span>
          </p>
        </div>
      </button>
    </article>
  )
}
