import { gsap } from '../../animation/studio'
import type { ServicesAnimationSettings } from '../../types/cms'

export function servicesMotion(
  root: HTMLElement,
  compact: boolean,
  settings: ServicesAnimationSettings,
) {
  const cleanups: Array<() => void> = []

  if (settings.enableEntrance) {
    const dur = compact ? 0.36 : 0.48
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: root, start: 'top 94%', once: true },
    })

    const eyebrow = root.querySelectorAll('.svc-eyebrow')
    const sparkle = root.querySelectorAll('.svc-sparkle')
    const lines = root.querySelectorAll('.svc-line > span')
    const ovalPath = root.querySelector<SVGPathElement>('.svc-hand-oval-path')
    const highlight = root.querySelectorAll('.svc-heading-accent')
    const desc = root.querySelectorAll('.svc-description')
    const cards = root.querySelectorAll('.svc-card')
    const artNodes = root.querySelectorAll('.svc-art-entrance')
    const navBar = root.querySelectorAll('.svc-controls-bar')

    if (eyebrow.length) {
      tl.from(
        eyebrow,
        { opacity: 0.72, y: 8, duration: dur * 0.55, clearProps: 'transform,opacity' },
        0,
      )
    }
    if (sparkle.length) {
      tl.from(
        sparkle,
        {
          opacity: 0.6,
          scale: 0.7,
          duration: dur * 0.5,
          clearProps: 'transform,opacity',
        },
        0.04,
      )
    }
    if (lines.length) {
      tl.from(
        lines,
        {
          yPercent: 28,
          opacity: 0.8,
          duration: dur * 0.72,
          stagger: 0.06,
          clearProps: 'transform,opacity',
        },
        0.06,
      )
    }
    if (highlight.length && !compact) {
      tl.from(
        highlight,
        { opacity: 0.75, duration: dur * 0.5, clearProps: 'opacity' },
        0.12,
      )
    }
    if (ovalPath && !compact) {
      const len = ovalPath.getTotalLength()
      tl.fromTo(
        ovalPath,
        { strokeDasharray: len, strokeDashoffset: len, opacity: 0 },
        { strokeDashoffset: 0, opacity: 1, duration: dur * 0.9, ease: 'power2.out', clearProps: 'strokeDasharray,strokeDashoffset,opacity' },
        0.16,
      )
    }
    if (desc.length) {
      tl.from(
        desc,
        { opacity: 0.75, y: 10, duration: dur * 0.6, clearProps: 'transform,opacity' },
        0.14,
      )
    }
    if (cards.length) {
      tl.from(
        cards,
        {
          opacity: 0.82,
          y: compact ? 10 : 18,
          duration: dur * 0.75,
          stagger: Math.min(0.04, settings.staggerSec),
          clearProps: 'transform,opacity',
        },
        0.16,
      )
    }
    if (artNodes.length) {
      tl.from(
        artNodes,
        {
          opacity: 0,
          scale: 0.88,
          rotation: compact ? -4 : -8,
          duration: dur * 0.55,
          stagger: Math.min(0.04, settings.staggerSec),
          clearProps: 'transform,opacity',
        },
        0.2,
      )
    }
    if (navBar.length) {
      tl.from(
        navBar,
        { opacity: 0, y: 12, duration: dur * 0.45, clearProps: 'transform,opacity' },
        0.34,
      )
    }
  }

  // Optional desktop-only pointer tracking on outer `.svc-art-pointer` wrapper (zero conflict with CSS hover on `.svc-art-img`)
  if (!compact && settings.enablePointerTracking) {
    const cards = Array.from(root.querySelectorAll<HTMLElement>('.svc-card'))
    const strength = Math.min(14, Math.max(4, settings.parallaxIntensity))

    for (const card of cards) {
      const target = card.querySelector<HTMLElement>('.svc-art-pointer')
      if (!target) continue

      const qx = gsap.quickTo(target, 'x', { duration: 0.5, ease: 'power2.out' })
      const qy = gsap.quickTo(target, 'y', { duration: 0.5, ease: 'power2.out' })

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return
        const rect = card.getBoundingClientRect()
        const nx = (e.clientX - rect.left) / rect.width - 0.5
        const ny = (e.clientY - rect.top) / rect.height - 0.5
        qx(nx * strength)
        qy(ny * strength)
      }

      const onLeave = () => {
        qx(0)
        qy(0)
      }

      card.addEventListener('pointermove', onMove)
      card.addEventListener('pointerleave', onLeave)
      cleanups.push(() => {
        card.removeEventListener('pointermove', onMove)
        card.removeEventListener('pointerleave', onLeave)
      })
    }
  }

  return () => {
    for (const fn of cleanups) fn()
  }
}
