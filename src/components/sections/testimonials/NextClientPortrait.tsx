import { ArrowRight } from 'lucide-react'
import type { TestimonialItemConfig } from '../../../types/cms'
import { PortraitMediaSurface } from './PortraitMediaSurface'

interface NextClientPortraitProps {
  nextItem: TestimonialItemConfig | null
  nextIndex: number | null
  outgoingNextItem: TestimonialItemConfig | null
  outgoingNextIndex: number | null
  transitionKey: number
  grayscaleInactive: boolean
  showDesktop: boolean
  showMobile: boolean
  onSelectNext: () => void
}

export function NextClientPortrait({
  nextItem,
  nextIndex,
  outgoingNextItem,
  outgoingNextIndex,
  transitionKey,
  grayscaleInactive,
  showDesktop,
  showMobile,
  onSelectNext,
}: NextClientPortraitProps) {
  if (!nextItem || nextIndex === null) return null

  return (
    <div
      className={[
        'tm-next-portrait-col',
        showDesktop ? 'is-desktop-visible' : 'is-desktop-hidden',
        showMobile ? 'is-mobile-visible' : 'is-mobile-hidden',
      ].join(' ')}
      data-tm-entrance="next-portrait"
    >
      <button
        type="button"
        className="tm-next-portrait-btn"
        aria-label={`View next testimonial from ${nextItem.clientName}`}
        onClick={onSelectNext}
      >
        <div className="tm-next-aspect-shell">
          <div className="tm-portrait-stage" data-tm-next-stage>
            {outgoingNextItem && outgoingNextIndex !== null && (
              <div
                key={`next-out-${outgoingNextItem.id}-${transitionKey}`}
                className="tm-portrait-layer is-outgoing"
                data-tm-next-outgoing
                aria-hidden="true"
              >
                <PortraitMediaSurface
                  item={outgoingNextItem}
                  variant="next"
                  slotIndex={outgoingNextIndex}
                  isPreviewDimmed={grayscaleInactive}
                />
              </div>
            )}

            <div
              key={`next-in-${nextItem.id}-${transitionKey}`}
              className="tm-portrait-layer is-incoming"
              data-tm-next-incoming
            >
              <PortraitMediaSurface
                item={nextItem}
                variant="next"
                slotIndex={nextIndex}
                isPreviewDimmed={grayscaleInactive}
              />
            </div>
          </div>
        </div>

        <span className="tm-next-caption">
          <span className="tm-next-label">Next Story</span>
          <span className="tm-next-name">{nextItem.clientName}</span>
          <span className="tm-next-arrow" aria-hidden="true">
            <ArrowRight size={14} />
          </span>
        </span>
      </button>
    </div>
  )
}
