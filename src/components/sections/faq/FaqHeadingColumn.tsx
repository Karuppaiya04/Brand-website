import { ArrowUpRight } from 'lucide-react'
import type { MouseEvent } from 'react'
import type { AboutAccentShapeKind, FaqSectionConfig } from '../../../types/cms'

interface FaqHeadingColumnProps {
  content: FaqSectionConfig['content']
  showGeometricAccents: boolean
  accentVisibility: FaqSectionConfig['design']['accentVisibility']
  part: 'top' | 'cta'
}

function FaqGeometricShape({
  kind,
  color,
}: {
  kind: AboutAccentShapeKind
  color: string
}) {
  return (
    <div
      className={`faq-geo-item is-${kind}`}
      data-faq-geo={kind}
      style={{ color }}
      aria-hidden="true"
    >
      {kind === 'triangle' && (
        <svg viewBox="0 0 64 64" fill="none" className="faq-geo-svg">
          <polygon points="32,7 58,54 6,54" fill="currentColor" />
        </svg>
      )}
      {kind === 'circle' && (
        <svg viewBox="0 0 64 64" fill="none" className="faq-geo-svg">
          <circle cx="32" cy="32" r="24" fill="currentColor" />
        </svg>
      )}
      {kind === 'semicircle' && (
        <svg viewBox="0 0 64 64" fill="none" className="faq-geo-svg">
          <path d="M8 44A24 24 0 0 1 56 44Z" fill="currentColor" />
        </svg>
      )}
      {kind === 'square' && (
        <svg viewBox="0 0 64 64" fill="none" className="faq-geo-svg">
          <rect
            x="16"
            y="16"
            width="32"
            height="32"
            rx="3"
            transform="rotate(45 32 32)"
            fill="currentColor"
          />
        </svg>
      )}
    </div>
  )
}

function handleFaqCtaClick(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  kind: FaqSectionConfig['content']['ctaKind'],
) {
  const target = href.trim()
  if (target === '#project-brief' || kind === 'modal') {
    const dialog = document.querySelector<HTMLDialogElement>('#project-brief')
    if (dialog && !dialog.open) {
      event.preventDefault()
      dialog.showModal()
      return
    }
  }

  if (target.startsWith('#')) {
    const el = document.getElementById(target.slice(1))
    if (el) {
      event.preventDefault()
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
      return
    }
    if (target === '#contact') {
      const dialog = document.querySelector<HTMLDialogElement>('#project-brief')
      if (dialog && !dialog.open) {
        event.preventDefault()
        dialog.showModal()
      }
    }
  }
}

export function FaqHeadingColumn({
  content,
  showGeometricAccents,
  accentVisibility,
  part,
}: FaqHeadingColumnProps) {
  if (part === 'top') {
    return (
      <div className="faq-intro-wrap">
        {content.showHeading && (
          <h2 id="faq-heading" className="faq-heading">
            <span className="faq-heading-line">
              <span className="faq-heading-line-inner" data-faq-heading-line>
                {content.headingLine1}
              </span>
            </span>
            {content.headingHighlight && (
              <span className="faq-heading-line is-highlighted">
                <span className="faq-heading-line-inner" data-faq-heading-line>
                  {content.headingHighlight}
                </span>
              </span>
            )}
          </h2>
        )}

        {content.showDescription && content.description && (
          <p className="faq-description" data-faq-entrance="desc">
            {content.description}
          </p>
        )}

        {showGeometricAccents && (
          <div className="faq-left-accents" aria-hidden="true">
            {accentVisibility.triangle && (
              <FaqGeometricShape kind="triangle" color="#F0E3F5" />
            )}
            {accentVisibility.circle && (
              <FaqGeometricShape kind="circle" color="#F67040" />
            )}
            {accentVisibility.semicircle && (
              <FaqGeometricShape kind="semicircle" color="#0028BD" />
            )}
            {accentVisibility.square && (
              <FaqGeometricShape kind="square" color="#DAFF55" />
            )}
          </div>
        )}
      </div>
    )
  }

  if (!content.showCtaBlock) return null

  return (
    <div className="faq-cta-block" data-faq-entrance="cta">
      {content.ctaStatement && (
        <p className="faq-cta-statement">{content.ctaStatement}</p>
      )}
      <a
        href={content.ctaHref}
        className="faq-cta-button"
        onClick={(e) => handleFaqCtaClick(e, content.ctaHref, content.ctaKind)}
      >
        <span>{content.ctaLabel}</span>
        <span className="faq-cta-arrow" aria-hidden="true">
          <ArrowUpRight size={16} strokeWidth={2.2} />
        </span>
      </a>
    </div>
  )
}
