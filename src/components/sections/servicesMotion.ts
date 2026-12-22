import { gsap } from '../../animation/studio'
import type { ServicesAnimationSettings } from '../../types/cms'

export function servicesMotion(
  root: HTMLElement,
  compact: boolean,
  settings: ServicesAnimationSettings,
) {
  const cleanups: Array<() => void> = []

  if (settings.enableEntrance) {
    const dur = compact ? Math.min(0.65, settings.durationSec * 0.68) : settings.durationSec
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: root, start: 'top 84%', once: true },
    })

    const eyebrow = root.querySelectorAll('.svc-eyebrow')
    const sparkle = root.querySelectorAll('.svc-sparkle')
    const lines = root.querySelectorAll('.svc-line > span')
    const highlight = root.querySelectorAll('.svc-heading-accent')
    const desc = root.querySelectorAll('.svc-description')
    const cards = root.querySelectorAll('.svc-card')
    const artNodes = root.querySelectorAll('.svc-art-entrance')
    const navBar = root.querySelectorAll('.svc-controls-bar')

    if (eyebrow.length) {
      tl.from(
        eyebrow,
        { opacity: 0, y: compact ? 10 : 16, duration: dur * 0.45, clearProps: 'transform,opacity' },
        0,
      )
    }
    if (sparkle.length) {
      tl.from(
        sparkle,
        {
          opacity: 0,
          scale: 0.4,
          rotation: -45,
          duration: dur * 0.5,
          clearProps: 'transform,opacity',
        },
        0.05,
      )
    }
    if (lines.length) {
      tl.from(
        lines,
        {
          yPercent: 110,
          duration: dur * 0.68,
          stagger: 0.09,
          clearProps: 'transform',
        },
        0.1,
      )
    }
    if (highlight.length && !compact) {
      tl.from(
        highlight,
        { opacity: 0.3, xPercent: -4, duration: dur * 0.55, clearProps: 'transform,opacity' },
        0.24,
      )
    }
    if (desc.length) {
      tl.from(
        desc,
        { opacity: 0, y: compact ? 12 : 18, duration: dur * 0.55, clearProps: 'transform,opacity' },
        0.28,
      )
    }
    if (cards.length) {
      tl.from(
        cards,
        {
          opacity: 0,
          y: compact ? 18 : 34,
          duration: dur * 0.65,
          stagger: settings.staggerSec,
          clearProps: 'transform,opacity',
        },
        0.34,
      )
    }
    if (artNodes.length) {
      tl.from(
        artNodes,
        {
          opacity: 0,
          scale: 0.84,
          rotation: compact ? -4 : -10,
          duration: dur * 0.65,
          stagger: settings.staggerSec,
          clearProps: 'transform,opacity',
        },
        0.44,
      )
    }
    if (navBar.length) {
      tl.from(
        navBar,
        { opacity: 0, y: 12, duration: dur * 0.45, clearProps: 'transform,opacity' },
        0.58,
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
