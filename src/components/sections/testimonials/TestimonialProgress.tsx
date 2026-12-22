import type { CSSProperties } from 'react'

interface TestimonialProgressProps {
  currentIndex: number
  total: number
  showDots: boolean
  onSelectIndex: (index: number) => void
}

export function TestimonialProgress({
  currentIndex,
  total,
  showDots,
  onSelectIndex,
}: TestimonialProgressProps) {
  if (total <= 1) return null

  const currentLabel = String(currentIndex + 1).padStart(2, '0')
  const totalLabel = String(total).padStart(2, '0')
  const pct = Math.min(100, Math.max(0, ((currentIndex + 1) / total) * 100))

  return (
    <div className="tm-progress-cluster">
      <div className="tm-counter" aria-hidden="true">
        <span className="tm-counter-current">{currentLabel}</span>
        <span className="tm-counter-sep">/</span>
        <span className="tm-counter-total">{totalLabel}</span>
      </div>

      <div
        className="tm-progress-track"
        role="progressbar"
        aria-label="Testimonial carousel progress"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={currentIndex + 1}
      >
        <div
          className="tm-progress-fill"
          style={{ '--tm-progress-pct': `${pct}%` } as CSSProperties}
        />
      </div>

      {showDots && (
        <div className="tm-dots" role="tablist" aria-label="Select testimonial">
          {Array.from({ length: total }).map((_, idx) => {
            const active = idx === currentIndex
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show testimonial ${idx + 1} of ${total}`}
                className={`tm-dot-btn${active ? ' is-active' : ''}`}
                onClick={() => onSelectIndex(idx)}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
