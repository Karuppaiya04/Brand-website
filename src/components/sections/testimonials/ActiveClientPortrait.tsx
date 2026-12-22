import { Play } from 'lucide-react'
import { resolveTestimonialVideo } from '../../../config/sections/testimonials.config'
import type { TestimonialItemConfig } from '../../../types/cms'
import { PortraitMediaSurface } from './PortraitMediaSurface'

interface ActiveClientPortraitProps {
  activeItem: TestimonialItemConfig
  activeIndex: number
  outgoingItem: TestimonialItemConfig | null
  outgoingIndex: number | null
  transitionKey: number
  showVideoTrigger: boolean
  onOpenVideo: (item: TestimonialItemConfig, triggerEl: HTMLElement | null) => void
}

export function ActiveClientPortrait({
  activeItem,
  activeIndex,
  outgoingItem,
  outgoingIndex,
  transitionKey,
  showVideoTrigger,
  onOpenVideo,
}: ActiveClientPortraitProps) {
  const videoMedia = showVideoTrigger ? resolveTestimonialVideo(activeItem) : null

  return (
    <div className="tm-active-portrait-col" data-tm-entrance="active-portrait">
      <div className="tm-portrait-aspect-shell">
        <div className="tm-portrait-stage" data-tm-active-stage>
          {outgoingItem && outgoingIndex !== null && (
            <div
              key={`active-out-${outgoingItem.id}-${transitionKey}`}
              className="tm-portrait-layer is-outgoing"
              data-tm-active-outgoing
              aria-hidden="true"
            >
              <PortraitMediaSurface
                item={outgoingItem}
                variant="active"
                slotIndex={outgoingIndex}
              />
            </div>
          )}

          <div
            key={`active-in-${activeItem.id}-${transitionKey}`}
            className="tm-portrait-layer is-incoming"
            data-tm-active-incoming
          >
            <PortraitMediaSurface
              item={activeItem}
              variant="active"
              slotIndex={activeIndex}
            />
          </div>
        </div>

        {videoMedia && (
          <button
            type="button"
            className="tm-video-trigger"
            aria-label={`Play video testimonial from ${activeItem.clientName}`}
            onClick={(e) => onOpenVideo(activeItem, e.currentTarget)}
          >
            <span className="tm-video-trigger-icon" aria-hidden="true">
              <Play size={14} fill="currentColor" />
            </span>
            <span className="tm-video-trigger-text">Watch Story</span>
          </button>
        )}
      </div>
    </div>
  )
}
