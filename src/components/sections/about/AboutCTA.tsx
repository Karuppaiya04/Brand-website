import { ArrowUpRight } from 'lucide-react'
import type { MouseEvent } from 'react'
import type { AboutCtaConfig } from '../../../types/cms'

interface AboutCTAProps {
  primaryCta: AboutCtaConfig
  secondaryCta: AboutCtaConfig
}

function handleActionClick(
  event: MouseEvent<HTMLAnchorElement>,
  cta: AboutCtaConfig,
) {
  const targetHref = cta.href.trim()

  if (targetHref === '#project-brief' || cta.kind === 'modal') {
    const briefDialog =
      document.querySelector<HTMLDialogElement>('#project-brief')
    if (briefDialog && !briefDialog.open) {
      event.preventDefault()
      briefDialog.showModal()
      return
    }
  }

  if (targetHref.startsWith('#')) {
    const targetEl = document.getElementById(targetHref.slice(1))
    if (targetEl) {
      event.preventDefault()
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      targetEl.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      })
      return
    }

    if (targetHref === '#contact') {
      const briefDialog =
        document.querySelector<HTMLDialogElement>('#project-brief')
      if (briefDialog && !briefDialog.open) {
        event.preventDefault()
        briefDialog.showModal()
      }
    }
  }
}

export function AboutCTA({ primaryCta, secondaryCta }: AboutCTAProps) {
  const showPrimary = primaryCta.enabled && primaryCta.label.trim().length > 0
  const showSecondary =
    secondaryCta.enabled && secondaryCta.label.trim().length > 0

  if (!showPrimary && !showSecondary) return null

  return (
    <div className="au-cta-group">
      {showPrimary && (
        <div className="au-cta-magnetic" data-au-magnetic>
          <a
            href={primaryCta.href}
            className="au-cta-button is-primary"
            target={primaryCta.openInNewTab ? '_blank' : undefined}
            rel={primaryCta.openInNewTab ? 'noopener noreferrer' : undefined}
            onClick={(event) => handleActionClick(event, primaryCta)}
          >
            <span className="au-cta-label">{primaryCta.label}</span>
            <span className="au-cta-arrow" aria-hidden="true">
              <ArrowUpRight size={16} strokeWidth={2.2} />
            </span>
          </a>
        </div>
      )}

      {showSecondary && (
        <div className="au-cta-magnetic" data-au-magnetic>
          <a
            href={secondaryCta.href}
            className="au-cta-button is-secondary"
            target={secondaryCta.openInNewTab ? '_blank' : undefined}
            rel={secondaryCta.openInNewTab ? 'noopener noreferrer' : undefined}
            onClick={(event) => handleActionClick(event, secondaryCta)}
          >
            <span className="au-cta-label">{secondaryCta.label}</span>
            <span className="au-cta-arrow is-secondary" aria-hidden="true">
              <ArrowUpRight size={16} strokeWidth={2.2} />
            </span>
          </a>
        </div>
      )}
    </div>
  )
}
