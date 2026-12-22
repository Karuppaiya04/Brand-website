import { gsap } from '../../../animation/studio'
import type { ResultsImpactSectionConfig } from '../../../types/cms'

export function initResultsImpactMotion(
  root: HTMLElement,
  compact: boolean,
  config: ResultsImpactSectionConfig,
) {
  const anim = config.animation
  if (!anim.enableEntrance) return

  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: { trigger: root, start: 'top 84%', once: true },
  })

  const lines = root.querySelectorAll('.ri-line > span')
  const highlight = root.querySelectorAll('.ri-heading-highlight')
  const desc = root.querySelectorAll('.ri-description')
  const cards = root.querySelectorAll('.ri-card')
  const arts = root.querySelectorAll('.ri-art')

  if (lines.length) {
    tl.from(
      lines,
      {
        yPercent: 110,
        duration: compact ? 0.5 : 0.72,
        stagger: 0.09,
        clearProps: 'transform',
      },
      0,
    )
  }

  if (highlight.length && !compact) {
    tl.from(
      highlight,
      { opacity: 0.35, duration: 0.45, clearProps: 'opacity' },
      0.16,
    )
  }

  if (desc.length) {
    tl.from(
      desc,
      {
        opacity: 0,
        y: compact ? 12 : 18,
        duration: compact ? 0.45 : 0.62,
        clearProps: 'transform,opacity',
      },
      0.22,
    )
  }

  if (cards.length) {
    tl.from(
      cards,
      {
        opacity: 0,
        y: compact ? 18 : 30,
        scale: 0.97,
        duration: compact ? 0.48 : 0.68,
        stagger: anim.staggerSec,
        clearProps: 'transform,opacity',
      },
      0.28,
    )
  }

  if (arts.length && anim.enableGeometricAnimation) {
    tl.from(
      arts,
      {
        opacity: 0,
        scale: 0.65,
        rotation: -16 * anim.geometricRotationIntensity,
        duration: compact ? 0.45 : 0.6,
        stagger: anim.staggerSec,
        clearProps: 'transform,opacity',
      },
      0.38,
    )
  }
}
