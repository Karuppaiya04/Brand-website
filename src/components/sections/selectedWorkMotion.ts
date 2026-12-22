import { gsap } from '../../animation/studio'

export function selectedWorkMotion(root: HTMLElement, compact: boolean) {
  const headerTargets = Array.from(root.querySelectorAll<HTMLElement>('[data-sw-reveal]'))
  const mediaFrames = Array.from(root.querySelectorAll<HTMLElement>('.sw-media-reveal'))

  if (headerTargets.length > 0) {
    gsap.from(headerTargets, {
      y: compact ? 16 : 28,
      opacity: 0,
      duration: compact ? 0.45 : 0.72,
      stagger: compact ? 0.04 : 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: root, start: 'top 86%', once: true },
    })
  }

  if (mediaFrames.length > 0) {
    if (compact) {
      gsap.from(mediaFrames, {
        y: 16,
        opacity: 0,
        duration: 0.48,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.sw-carousel', start: 'top 90%', once: true },
      })
    } else {
      gsap.from(mediaFrames, {
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.inOut',
        clearProps: 'clipPath',
        scrollTrigger: { trigger: '.sw-carousel', start: 'top 88%', once: true },
      })
    }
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
