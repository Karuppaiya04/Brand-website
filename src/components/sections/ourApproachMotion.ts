import { gsap, ScrollTrigger } from '../../animation/studio'
import type {
  ApproachEntranceDirection,
  ApproachStep,
  OurApproachSectionConfig,
} from '../../types/cms'

function getDirectionalOffset(direction: ApproachEntranceDirection, maxRot: number) {
  switch (direction) {
    case 'lower-left':
      return { x: -130, y: 260, rotation: -maxRot }
    case 'lower-right':
      return { x: 130, y: 260, rotation: maxRot }
    case 'lower-center':
      return { x: 0, y: 270, rotation: -maxRot * 0.65 }
    case 'left':
      return { x: -240, y: 70, rotation: maxRot * 0.85 }
    case 'right':
      return { x: 240, y: 70, rotation: -maxRot * 0.85 }
  }
}

function getRestTilt(idx: number): number {
  const tilts = [-1.5, 1.5, 0, -1.5, 1.5]
  return tilts[idx % tilts.length]
}

export function initPinnedApproachScene(
  stage: HTMLElement,
  steps: ApproachStep[],
  config: OurApproachSectionConfig,
  progressFillEl: HTMLElement | null,
  counterEl: HTMLElement | null,
) {
  const cleanups: Array<() => void> = []
  const anim = config.animation
  const maxRot = config.desktop.maxRotationDeg * anim.cardRotationIntensity
  const entryScale = Math.max(0.84, 1 - 0.08 * anim.cardScaleIntensity)
  const total = steps.length

  // Stage 1: Entrance reveal for eyebrow, oversized APPROACH heading & geometric accents
  const headerEls = stage.querySelectorAll('[data-ap-reveal]')
  const bgHeading = stage.querySelector<HTMLElement>('.ap-bg-heading')
  const geos = Array.from(stage.querySelectorAll<HTMLElement>('.ap-geo'))

  if (headerEls.length > 0) {
    gsap.from(headerEls, {
      y: 22,
      opacity: 0,
      duration: 0.72,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: stage, start: 'top 84%', once: true },
    })
  }

  if (bgHeading && anim.animateBackgroundHeading) {
    gsap.from(bgHeading, {
      clipPath: 'inset(0 0 100% 0)',
      y: 28,
      duration: 0.85,
      ease: 'power3.out',
      clearProps: 'clipPath,transform',
      scrollTrigger: { trigger: stage, start: 'top 84%', once: true },
    })
  }

  if (geos.length > 0 && anim.animateGeometricAccents) {
    gsap.from(geos, {
      scale: 0.65,
      opacity: 0,
      duration: 0.75,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: stage, start: 'top 84%', once: true },
    })
  }

  // Stage 2–5: Controlled pinning + sequential floating card choreography
  const cardNodes = Array.from(stage.querySelectorAll<HTMLElement>('.ap-card-scroll'))
  if (cardNodes.length > 0) {
    const scrollPx = Math.max(
      480,
      Math.round((total * anim.scrollDurationPerCardVh * window.innerHeight) / 100),
    )

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stage,
        start: 'top top',
        end: () => `+=${scrollPx}`,
        pin: true,
        pinSpacing: true,
        scrub: anim.scrubIntensity,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate(self) {
          if (progressFillEl) {
            progressFillEl.style.transform = `scaleX(${self.progress.toFixed(4)})`
          }
          if (counterEl && total > 0) {
            const active = Math.min(total, Math.max(1, Math.floor(self.progress * total) + 1))
            counterEl.textContent = String(active).padStart(2, '0')
          }
        },
      },
    })

    if (bgHeading && anim.animateBackgroundHeading) {
      tl.fromTo(bgHeading, { scale: 0.96 }, { scale: 1.03, ease: 'none', duration: total * 0.95 }, 0)
    }

    if (geos.length > 0 && anim.animateGeometricAccents) {
      geos.forEach((geo, idx) => {
        const shift = (idx % 2 === 0 ? -1 : 1) * (16 + anim.parallaxIntensity)
        tl.to(geo, { yPercent: shift, rotation: idx % 2 === 0 ? 18 : -18, ease: 'none', duration: total * 0.95 }, 0)
      })
    }

    steps.forEach((step, idx) => {
      const el = cardNodes[idx]
      if (!el) return
      const offset = getDirectionalOffset(step.entranceDirection, maxRot)
      const intensity = step.animationIntensity || 1
      const restTilt = getRestTilt(idx)
      const tStart = idx * 0.65

      gsap.set(el, {
        x: offset.x * intensity,
        y: offset.y * intensity,
        rotation: offset.rotation * intensity,
        scale: entryScale,
        opacity: 0,
      })

      // Enter dramatically into dedicated constellation slot and remain visible alongside previous cards
      tl.to(
        el,
        {
          x: 0,
          y: 0,
          rotation: restTilt,
          scale: 1,
          opacity: 1,
          duration: 0.48,
          ease: 'power3.out',
        },
        tStart,
      )
    })

    // Brief settle hold with all 5 cards visible together before unpinning
    tl.to({}, { duration: 0.45 })
  }

  // Desktop pointer artwork micro-response (isolated on .ap-art-svg / .ap-art-img inside .ap-art-pointer)
  const cards = Array.from(stage.querySelectorAll<HTMLElement>('.ap-card-surface'))
  for (const card of cards) {
    const art = card.querySelector<HTMLElement>('.ap-art-svg, .ap-art-img')
    if (!art) continue
    const qx = gsap.quickTo(art, 'x', { duration: 0.45, ease: 'power2.out' })
    const qy = gsap.quickTo(art, 'y', { duration: 0.45, ease: 'power2.out' })

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const rect = card.getBoundingClientRect()
      qx(((e.clientX - rect.left) / rect.width - 0.5) * 10)
      qy(((e.clientY - rect.top) / rect.height - 0.5) * 10)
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

  ScrollTrigger.refresh()

  return () => {
    for (const fn of cleanups) fn()
  }
}

export function initFlowApproachMotion(
  stage: HTMLElement,
  config: OurApproachSectionConfig,
  progressFillEl: HTMLElement | null,
  counterEl: HTMLElement | null,
  total: number,
) {
  const anim = config.animation
  const bgHeading = stage.querySelector<HTMLElement>('.ap-bg-heading')
  const headerEls = stage.querySelectorAll('[data-ap-reveal]')
  const arena = stage.querySelector<HTMLElement>('.ap-cards-arena')
  const cards = Array.from(stage.querySelectorAll<HTMLElement>('.ap-card-scroll'))
  const geos = Array.from(stage.querySelectorAll<HTMLElement>('.ap-geo'))
  const compact = window.matchMedia('(max-width: 47.999rem)').matches

  if (headerEls.length > 0) {
    gsap.from(headerEls, {
      y: 16,
      opacity: 0,
      duration: 0.48,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: stage, start: 'top 88%', once: true },
    })
  }

  if (bgHeading && anim.animateBackgroundHeading) {
    gsap.from(bgHeading, {
      clipPath: 'inset(0 0 100% 0)',
      duration: 0.65,
      ease: 'power3.out',
      clearProps: 'clipPath',
      scrollTrigger: { trigger: stage, start: 'top 88%', once: true },
    })
  }

  if (geos.length > 0 && anim.animateGeometricAccents) {
    gsap.from(geos, {
      scale: 0.72,
      opacity: 0,
      duration: 0.6,
      stagger: 0.07,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: stage, start: 'top 88%', once: true },
    })
  }

  if (cards.length > 0 && !compact) {
    // Progressive scroll-scrubbed sequential arrival: Card 1 enters first and stays,
    // followed one by one by Cards 2, 3, 4, and 5 so all 5 remain visible together.
    const seqTl = gsap.timeline({
      scrollTrigger: {
        trigger: arena ?? stage,
        start: 'top 88%',
        end: 'bottom 78%',
        scrub: 0.45,
        invalidateOnRefresh: true,
        onUpdate(self) {
          if (progressFillEl) {
            progressFillEl.style.transform = `scaleX(${Math.max(0.08, self.progress).toFixed(4)})`
          }
          if (counterEl && total > 0) {
            const active = Math.min(total, Math.max(1, Math.ceil(self.progress * total)))
            counterEl.textContent = String(active).padStart(2, '0')
          }
        },
      },
    })

    cards.forEach((card, idx) => {
      const yOffset = idx % 2 === 0 ? 44 : 52
      const rot = idx % 2 === 0 ? -3.5 : 3.5
      gsap.set(card, { y: yOffset, scale: 0.92, rotation: rot, opacity: 0 })

      seqTl.to(
        card,
        {
          y: 0,
          scale: 1,
          rotation: 0,
          opacity: 1,
          duration: 0.28,
          ease: 'power2.out',
        },
        idx * 0.18,
      )
    })
  } else if (cards.length > 0) {
    cards.forEach((card, idx) => {
      const rot = idx % 2 === 0 ? -2.5 : 2.5
      gsap.from(card, {
        y: 26,
        scale: 0.95,
        rotation: rot,
        opacity: 0,
        duration: 0.52,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: card, start: 'top 92%', once: true },
      })
    })
  }
}
