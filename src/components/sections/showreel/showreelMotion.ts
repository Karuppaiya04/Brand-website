import { gsap, ScrollTrigger } from '../../../animation/studio'
import type { ShowreelSectionConfig } from '../../../types/cms'

export function initShowreelMotion(
  root: HTMLElement,
  compact: boolean,
  shortViewport: boolean,
  config: ShowreelSectionConfig,
) {
  const anim = config.animation

  if (anim.enableHeadingAnimation) {
    const lines = root.querySelectorAll('.sr-line > span')
    const highlight = root.querySelectorAll('.sr-heading-highlight')
    const desc = root.querySelectorAll('.sr-description')

    const headTl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: root, start: 'top 84%', once: true },
    })

    if (lines.length) {
      headTl.from(
        lines,
        {
          yPercent: 112,
          duration: compact ? 0.5 : Math.min(0.7, anim.entranceDurationSec),
          stagger: 0.08,
          clearProps: 'transform',
        },
        0,
      )
    }

    if (highlight.length && !compact) {
      headTl.from(
        highlight,
        {
          opacity: 0.35,
          duration: 0.4,
          clearProps: 'opacity',
        },
        0.14,
      )
    }

    if (desc.length) {
      headTl.from(
        desc,
        {
          opacity: 0,
          y: compact ? 10 : 14,
          duration: compact ? 0.4 : 0.55,
          clearProps: 'transform,opacity',
        },
        0.2,
      )
    }
  }

  // Vertical 4-card reel strip sequential stagger entrance
  const reelCards = Array.from(root.querySelectorAll<HTMLElement>('.sr-reel-card'))
  if (reelCards.length > 0) {
    gsap.from(reelCards, {
      y: compact ? 18 : 26,
      opacity: 0,
      duration: compact ? 0.48 : 0.62,
      stagger: compact ? 0.06 : 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: root.querySelector('.sr-reels-grid') ?? root,
        start: 'top 86%',
        once: true,
      },
    })
  }

  // Fallback single video player entrance if reel strip is empty
  const frame = root.querySelector<HTMLElement>('.sr-video-frame')
  if (frame) {
    gsap.from(frame, {
      clipPath: compact ? 'inset(8% 0% 8% 0% round 12px)' : 'inset(0% 8% 0% 8% round 18px)',
      opacity: 0,
      duration: compact ? 0.5 : 0.68,
      ease: 'power3.out',
      clearProps: 'clipPath,opacity',
      scrollTrigger: { trigger: frame, start: 'top 88%', once: true },
    })
  }

  if (!shortViewport) {
    ScrollTrigger.refresh()
  }
}
