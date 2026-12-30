import { gsap } from '../../animation/studio'

export function selectedWorkMotion(root: HTMLElement, compact: boolean) {
  const headerTargets = Array.from(root.querySelectorAll<HTMLElement>('[data-sw-reveal]'))
  const mediaFrames = Array.from(root.querySelectorAll<HTMLElement>('.sw-media-reveal'))

  if (headerTargets.length > 0) {
    gsap.from(headerTargets, {
      y: compact ? 12 : 18,
      opacity: 0.72,
      duration: compact ? 0.35 : 0.48,
      stagger: compact ? 0.03 : 0.05,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: root, start: 'top 94%', once: true },
    })
  }

  if (mediaFrames.length > 0) {
    gsap.from(mediaFrames, {
      y: compact ? 10 : 16,
      opacity: 0.84,
      duration: compact ? 0.35 : 0.48,
      stagger: 0.04,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.sw-carousel', start: 'top 95%', once: true },
    })
  }

  if (compact) return

  const geos = Array.from(root.querySelectorAll<HTMLElement>('.sw-geo[data-depth]'))
  for (const el of geos) {
    const depth = Number(el.dataset.depth || '10')
    gsap.fromTo(
      el,
      { yPercent: -depth },
      {
        yPercent: depth,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    )
  }
}
