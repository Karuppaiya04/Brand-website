import { ArrowUpRight } from 'lucide-react'
import type { ContactEnquiryDesignSettings } from '../../../types/cms'

interface ContactGradientArtworkProps {
  showArtworkCanvas: boolean
  showGeometricAccents: boolean
  accentVisibility: ContactEnquiryDesignSettings['accentVisibility']
  showSupportingStatement: boolean
  supportingStatement: string
  gradientAnimated: boolean
  hideOnMobile: boolean
  onBookStrategyCall?: () => void
}

function renderStrategyHeadline(text: string) {
  const match = text.match(/^(.*?)(One[- ]Time Strategy Call)(.*)$/i)
  if (!match) {
    return <span>{text}</span>
  }
  const [, before, highlight, after] = match
  return (
    <>
      {before && <span className="ct-strategy-light">{before}</span>}
      <strong className="ct-strategy-accent">{highlight}</strong>
      {after && <span className="ct-strategy-light">{after}</span>}
    </>
  )
}

export function ContactGradientArtwork({
  showArtworkCanvas,
  showSupportingStatement,
  supportingStatement,
  gradientAnimated,
  hideOnMobile,
  onBookStrategyCall,
}: ContactGradientArtworkProps) {
  if (!showArtworkCanvas) return null

  return (
    <div
      className={[
        'ct-artwork-card',
        gradientAnimated ? 'is-gradient-animated' : '',
        hideOnMobile ? 'is-mobile-hidden' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-ct-entrance="artwork"
      data-ct-pointer-stage
    >
      <div className="ct-artwork-gradient" aria-hidden="true" />
      <div className="ct-artwork-grid" aria-hidden="true" />

      <div className="ct-artwork-copy ct-strategy-content">
        {showSupportingStatement && supportingStatement && (
          <p className="ct-strategy-headline">{renderStrategyHeadline(supportingStatement)}</p>
        )}
        <button
          type="button"
          className="ct-strategy-pill"
          onClick={() => onBookStrategyCall?.()}
        >
          <span>Book a 1:1 with ICS</span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
