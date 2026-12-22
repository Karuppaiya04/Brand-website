import { useEffect, useState } from 'react'
import type { ShowreelMontageItem } from '../../../types/cms'

interface CreativeMontagePreviewProps {
  items: ShowreelMontageItem[]
  active: boolean
  isMobile: boolean
  transitionMs: number
  objectPosition: string
}

export function CreativeMontagePreview({
  items,
  active,
  isMobile,
  transitionMs,
  objectPosition,
}: CreativeMontagePreviewProps) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!active || items.length <= 1) return
    const current = items[index % items.length]
    const delay = current?.durationMs ?? 3200
    const timer = window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % items.length)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [active, items, index])

  if (items.length === 0) return null

  return (
    <div
      className="sr-montage"
      style={{ transitionDuration: `${transitionMs}ms` }}
    >
      {items.map((item, idx) => {
        const isCurrent = idx === index % items.length
        const media = isMobile && item.mobileMedia ? item.mobileMedia : item.desktopMedia
        return (
          <div
            key={item.id}
            className="sr-montage-slide"
            data-active={isCurrent ? 'true' : 'false'}
            data-transition={item.transitionType}
            style={{ transitionDuration: `${transitionMs}ms` }}
            aria-hidden={!isCurrent || undefined}
          >
            <img
              src={media.url}
              alt={media.alt || item.title}
              width={media.width}
              height={media.height}
              style={{ objectPosition }}
              loading="lazy"
              decoding="async"
            />
          </div>
        )
      })}
    </div>
  )
}
