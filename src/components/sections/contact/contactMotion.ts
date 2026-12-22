import { gsap } from '../../../animation/studio'
import type { ContactEnquiryAnimationSettings } from '../../../types/cms'

export function triggerContactSuccessCelebration(root: HTMLElement): void {
  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches
  if (prefersReduced) return

  const shapes = Array.from(root.querySelectorAll<HTMLElement>('[data-ct-geo]'))
  if (shapes.length === 0) return

  gsap.fromTo(
    shapes,
    { scale: 1 },
    {
      scale: 1.24,
      rotation: '+=24',
      duration: 0.35,
      stagger: 0.05,
      yoyo: true,
      repeat: 1,
      ease: 'back.out(1.6)',
    },
  )
}

export function initContactMotion(
  root: HTMLElement,
  animation: ContactEnquiryAnimationSettings,
): () => void {
  const headingLines = Array.from(
    root.querySelectorAll<HTMLElement>('[data-ct-heading-line]'),
  )
  const descEl = root.querySelector<HTMLElement>('[data-ct-entrance="desc"]')
  const artworkEl = root.querySelector<HTMLElement>('[data-ct-entrance="artwork"]')
  const submitZone = root.querySelector<HTMLElement>('[data-ct-entrance="submit-zone"]')
  const formGroups = Array.from(root.querySelectorAll<HTMLElement>('[data-ct-form-group]'))
  const geoEls = Array.from(root.querySelectorAll<HTMLElement>('[data-ct-geo]'))
  const pointerStage = root.querySelector<HTMLElement>('[data-ct-pointer-stage]')
  const magneticBtnWrap = root.querySelector<HTMLElement>('[data-ct-magnetic]')

  const allTargets = [
    ...headingLines,
    descEl,
    artworkEl,
    ...formGroups,
    submitZone,
    ...geoEls,
  ].filter((el): el is HTMLElement => Boolean(el))

  const settleImmediate = () => {
    gsap.set(allTargets, { clearProps: 'transform,opacity,scale' })
  }

  // Always guarantee interactive form visibility regardless of scroll jumps
  settleImmediate()

  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches

  if (!animation.enabled || prefersReduced) {
    return () => {}
  }

  const cleanups: Array<() => void> = []
  const ambientTweens: gsap.core.Tween[] = []
  let hasPlayedEntrance = false

  const playEntrance = () => {
    if (hasPlayedEntrance || !animation.enableEntrance) return
    hasPlayedEntrance = true

    if (headingLines.length > 0) {
      gsap.from(headingLines, {
        yPercent: 28,
        duration: animation.headingDurationSec,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
      })
    }

    if (artworkEl) {
      gsap.from(artworkEl, {
        y: 12,
        duration: 0.55,
        ease: 'power3.out',
        clearProps: 'transform',
      })
    }

    if (formGroups.length > 0) {
      gsap.from(formGroups, {
        y: 10,
        duration: 0.42,
        stagger: animation.formStaggerSec,
        ease: 'power2.out',
        clearProps: 'transform',
      })
    }
  }

  const mm = gsap.matchMedia()
  mm.add(
    {
      desktop: '(min-width: 1024px)',
      mobile: '(max-width: 767px)',
      finePointer: '(hover: hover) and (pointer: fine)',
    },
    (context) => {
      const cond = context.conditions
      const isDesktop = Boolean(cond?.desktop)
      const isMobile = Boolean(cond?.mobile)
      const isFinePointer = Boolean(cond?.finePointer)

      if (isMobile && !animation.mobileEnabled) {
        settleImmediate()
        return
      }

      if (animation.enableGeometricAnimation && geoEls.length > 0 && !isMobile) {
        const rotRange = Math.max(4, animation.geometricRotationIntensity)
        geoEls.forEach((shape, idx) => {
          const kind = shape.dataset.ctGeo
          const tween = gsap.to(shape, {
            rotation: kind === 'circle' ? 0 : idx % 2 === 0 ? rotRange : -rotRange,
            y: idx % 2 === 0 ? -7 : 7,
            scale: kind === 'circle' ? 1.07 : 1,
            duration: 3.4 + idx * 0.55,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            paused: true,
          })
          ambientTweens.push(tween)
        })
      }

      if (
        animation.enablePointerParallax &&
        pointerStage &&
        isDesktop &&
        isFinePointer
      ) {
        const range = Math.max(0, Math.min(20, animation.pointerIntensityPx))
        const depthItems = geoEls.map((el) => ({
          el,
          depthFactor: (Number(el.dataset.ctDepth ?? 10) / 16) * range,
          xTo: gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' }),
          yTo: gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' }),
        }))

        const onMove = (e: PointerEvent) => {
          const rect = pointerStage.getBoundingClientRect()
          const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
          const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
          const clampedX = Math.max(-1, Math.min(1, relX))
          const clampedY = Math.max(-1, Math.min(1, relY))
          for (const item of depthItems) {
            item.xTo(clampedX * item.depthFactor)
            item.yTo(clampedY * item.depthFactor)
          }
        }

        const onLeave = () => {
          for (const item of depthItems) {
            item.xTo(0)
            item.yTo(0)
          }
        }

        pointerStage.addEventListener('pointermove', onMove)
        pointerStage.addEventListener('pointerleave', onLeave)
        cleanups.push(() => {
          pointerStage.removeEventListener('pointermove', onMove)
          pointerStage.removeEventListener('pointerleave', onLeave)
        })
      }

      if (
        animation.enableMagneticSubmit &&
        magneticBtnWrap &&
        isDesktop &&
        isFinePointer
      ) {
        const btn = magneticBtnWrap.querySelector<HTMLElement>('.ct-submit-button')
        if (btn) {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.34, ease: 'power3.out' })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.34, ease: 'power3.out' })

          const onMove = (e: PointerEvent) => {
            const rect = magneticBtnWrap.getBoundingClientRect()
            const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
            const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
            xTo(Math.max(-1, Math.min(1, relX)) * 8)
            yTo(Math.max(-1, Math.min(1, relY)) * 6)
          }
          const onLeave = () => {
            xTo(0)
            yTo(0)
          }

          magneticBtnWrap.addEventListener('pointermove', onMove)
          magneticBtnWrap.addEventListener('pointerleave', onLeave)
          cleanups.push(() => {
            magneticBtnWrap.removeEventListener('pointermove', onMove)
            magneticBtnWrap.removeEventListener('pointerleave', onLeave)
          })
        }
      }
    },
    root,
  )

  let observer: IntersectionObserver | null = null
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        const inView = entry.isIntersecting
        root.classList.toggle('ct-in-viewport', inView)
        if (inView) {
          playEntrance()
        }
        for (const t of ambientTweens) {
          if (inView) t.play()
          else t.pause()
        }
      },
      { rootMargin: '80px 0px' },
    )
    observer.observe(root)
  } else {
    root.classList.add('ct-in-viewport')
    playEntrance()
    for (const t of ambientTweens) t.play()
  }

  return () => {
    observer?.disconnect()
    for (const fn of cleanups) fn()
    for (const t of ambientTweens) t.kill()
    mm.revert()
  }
}
