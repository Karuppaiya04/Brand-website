import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function reveal(scope: HTMLElement, targets: HTMLElement[], compact: boolean) {
  if (!targets.length) return
  return gsap.from(targets, {
    y: compact ? 14 : 36,
    opacity: 0,
    duration: compact ? 0.5 : 0.85,
    stagger: compact ? 0.04 : 0.08,
    ease: 'power3.out',
    scrollTrigger: { trigger: scope, start: 'top 94%', once: true },
  })
}

export function maskImage(image: HTMLElement) {
  return gsap.from(image, {
    clipPath: 'inset(0 0 100% 0)',
    duration: 0.95,
    ease: 'power3.inOut',
    scrollTrigger: { trigger: image, start: 'top 94%', once: true },
  })
}

export function parallax(frame: HTMLElement, layer: HTMLElement, distance = 8) {
  return gsap.fromTo(layer, { yPercent: -distance }, {
    yPercent: distance,
    ease: 'none',
    scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
  })
}

export { gsap, ScrollTrigger }
