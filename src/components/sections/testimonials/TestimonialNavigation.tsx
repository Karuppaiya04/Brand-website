import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { TestimonialProgress } from './TestimonialProgress'

interface TestimonialNavigationProps {
  currentIndex: number
  total: number
  prevLabel?: string
  nextLabel?: string
  showDots: boolean
  showOnMobile: boolean
  autoplayEnabled: boolean
  isAutoplayPaused: boolean
  onPrev: () => void
  onNext: () => void
  onSelectIndex: (index: number) => void
  onToggleAutoplay: () => void
}

export function TestimonialNavigation({
  currentIndex,
  total,
  prevLabel = 'Previous testimonial',
  nextLabel = 'Next testimonial',
  showDots,
  showOnMobile,
  autoplayEnabled,
  isAutoplayPaused,
  onPrev,
  onNext,
  onSelectIndex,
  onToggleAutoplay,
}: TestimonialNavigationProps) {
  if (total <= 1) return null

  return (
    <div
      className={`tm-nav-bar${showOnMobile ? '' : ' is-mobile-hidden'}`}
      data-tm-entrance="navigation"
    >
      <div className="tm-nav-arrows" role="group" aria-label="Testimonial controls">
        <button
          type="button"
          className="tm-nav-btn is-prev"
          aria-label={prevLabel}
          onClick={onPrev}
        >
          <ArrowLeft size={19} strokeWidth={2.1} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="tm-nav-btn is-next"
          aria-label={nextLabel}
          onClick={onNext}
        >
          <ArrowRight size={19} strokeWidth={2.2} aria-hidden="true" />
        </button>

        {autoplayEnabled && (
          <button
            type="button"
            className="tm-nav-btn is-autoplay"
            aria-label={isAutoplayPaused ? 'Resume testimonial autoplay' : 'Pause testimonial autoplay'}
            aria-pressed={isAutoplayPaused}
            onClick={onToggleAutoplay}
          >
            {isAutoplayPaused ? (
              <Play size={15} fill="currentColor" aria-hidden="true" />
            ) : (
              <Pause size={15} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <TestimonialProgress
        currentIndex={currentIndex}
        total={total}
        showDots={showDots}
        onSelectIndex={onSelectIndex}
      />
    </div>
  )
}
