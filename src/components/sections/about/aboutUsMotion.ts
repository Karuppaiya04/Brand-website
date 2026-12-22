import { gsap, ScrollTrigger } from '../../../animation/studio'
import type { AboutUsAnimationSettings } from '../../../types/cms'

interface InitAboutUsMotionParams {
  root: HTMLElement
  animation: AboutUsAnimationSettings
  colors: {
    highlight: string
    bright: string
    muted: string
  }
}

function isInOrAboveViewport(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect()
  const vh = window.innerHeight || 900
  return rect.top < vh * 0.92
}

export function initAboutUsMotion({
  root,
  animation,
  colors,
}: InitAboutUsMotionParams): () => void {
  const headingLines = Array.from(
    root.querySelectorAll<HTMLElement>('[data-au-heading-line]'),
  )
  const revealWraps = Array.from(
    root.querySelectorAll<HTMLElement>('[data-au-image-reveal]'),
  )
  const scaleWraps = Array.from(
    root.querySelectorAll<HTMLElement>('[data-au-image-scale]'),
  )
  const primaryParallax = root.querySelector<HTMLElement>(
    '[data-au-parallax="primary"]',
  )
  const secondaryParallax = root.querySelector<HTMLElement>(
    '[data-au-parallax="secondary"]',
  )
  const wordEls = Array.from(
    root.querySelectorAll<HTMLElement>('[data-au-word]'),
  )
  const statementEl = root.querySelector<HTMLElement>('[data-au-statement]')
  const descriptionWrap = root.querySelector<HTMLElement>('[data-au-description]')
  const numberEl = root.querySelector<HTMLElement>('[data-au-number]')
  const geoEls = Array.from(root.querySelectorAll<HTMLElement>('[data-au-geo]'))
  const magneticEls = Array.from(
    root.querySelectorAll<HTMLElement>('[data-au-magnetic]'),
  )

  const settleImmediate = () => {
    gsap.set(headingLines, { clearProps: 'transform,opacity' })
    gsap.set(revealWraps, { clearProps: 'clipPath,opacity' })
    gsap.set(scaleWraps, { clearProps: 'transform' })
    if (statementEl) gsap.set(statementEl, { clearProps: 'transform,opacity' })
    if (numberEl) gsap.set(numberEl, { clearProps: 'transform,opacity' })
    for (const word of wordEls) {
      word.style.color =
        word.dataset.auWord === 'highlight' ? colors.highlight : colors.bright
    }
  }

  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches

  if (!animation.enabled || prefersReduced) {
    settleImmediate()
    return () => {}
  }

  const cleanupCallbacks: Array<() => void> = []
  const ambientTweens: gsap.core.Tween[] = []
  const mm = gsap.matchMedia()

  mm.add(
    {
      desktop: '(min-width: 1024px)',
      tabletOrMobile: '(max-width: 1023px)',
      mobile: '(max-width: 767px)',
      finePointer: '(hover: hover) and (pointer: fine)',
    },
    (context) => {
      const conditions = context.conditions
      const isDesktop = Boolean(conditions?.desktop)
      const isMobile = Boolean(conditions?.mobile)
      const isFinePointer = Boolean(conditions?.finePointer)

      if (isMobile && !animation.mobileEnabled) {
        settleImmediate()
        return
      }

      // Stage 1: Masked heading reveal + statement reveal
      if (animation.enableHeadingReveal && headingLines.length > 0) {
        if (isInOrAboveViewport(root)) {
          gsap.set(headingLines, { yPercent: 0, opacity: 1 })
          if (statementEl) gsap.set(statementEl, { y: 0, opacity: 1 })
        } else {
          gsap.set(headingLines, { yPercent: 112, opacity: 0 })
          if (statementEl) gsap.set(statementEl, { y: 20, opacity: 0 })

          const headingTl = gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: 'top 82%',
              once: true,
            },
          })

          headingTl.to(headingLines, {
            yPercent: 0,
            opacity: 1,
            duration: animation.headingEntranceDurationSec,
            stagger: animation.staggerSec,
            ease: 'power3.out',
          })

          if (statementEl) {
            headingTl.to(
              statementEl,
              {
                y: 0,
                opacity: 1,
                duration: 0.7,
                ease: 'power3.out',
              },
              '-=0.45',
            )
          }
        }
      }

      // Stage 2: Scroll-linked progressive word color reveal (readable throughout)
      if (
        animation.enableScrollTextHighlight &&
        wordEls.length > 0 &&
        descriptionWrap
      ) {
        const highlightEls: HTMLElement[] = []
        const regularEls: HTMLElement[] = []
        for (const el of wordEls) {
          el.style.color = colors.muted
          if (el.dataset.auWord === 'highlight') {
            highlightEls.push(el)
          } else {
            regularEls.push(el)
          }
        }

        const totalWords = wordEls.length
        const wordTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: descriptionWrap,
            start: isDesktop ? 'top 84%' : 'top 88%',
            end: isDesktop ? 'bottom 56%' : 'bottom 64%',
            scrub: animation.textRevealScrub,
          },
        })

        wordEls.forEach((word, index) => {
          const targetColor =
            word.dataset.auWord === 'highlight' ? colors.highlight : colors.bright
          wordTimeline.fromTo(
            word,
            { color: colors.muted },
            {
              color: targetColor,
              duration: 0.35,
              ease: 'none',
            },
            (index / Math.max(1, totalWords)) * 2.2,
          )
        })

        void highlightEls
        void regularEls
      } else {
        for (const word of wordEls) {
          word.style.color =
            word.dataset.auWord === 'highlight' ? colors.highlight : colors.bright
        }
      }

      // Stage 3: Cinematic image mask + scale reveals (separate wrapper from parallax)
      if (animation.enableImageMaskReveal && revealWraps.length > 0) {
        const maskDurationSec = animation.imageMaskDurationMs / 1000
        const staggerSec = animation.imageMaskStaggerMs / 1000

        revealWraps.forEach((wrap, idx) => {
          const scaleTarget = scaleWraps[idx]
          if (isInOrAboveViewport(wrap)) {
            gsap.set(wrap, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 })
            if (scaleTarget) gsap.set(scaleTarget, { scale: 1 })
            return
          }

          gsap.set(wrap, { clipPath: 'inset(14% 0% 0% 0%)', opacity: 0.35 })
          if (scaleTarget) gsap.set(scaleTarget, { scale: 1.09 })

          const tl = gsap.timeline({
            delay: idx * staggerSec,
            scrollTrigger: {
              trigger: wrap,
              start: 'top 86%',
              once: true,
            },
          })

          tl.to(wrap, {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: maskDurationSec,
            ease: 'power3.out',
          })

          if (scaleTarget) {
            tl.to(
              scaleTarget,
              {
                scale: 1,
                duration: maskDurationSec * 1.08,
                ease: 'power2.out',
              },
              0,
            )
          }
        })
      }

      // Stage 4: Layered image parallax on separate `.au-parallax-layer` wrappers
      if (animation.enableParallax && (primaryParallax || secondaryParallax)) {
        const intensity = isDesktop ? 1 : isMobile ? 0.35 : 0.65
        if (primaryParallax && animation.primaryParallaxPx > 0) {
          const offset = Math.round(animation.primaryParallaxPx * intensity)
          gsap.fromTo(
            primaryParallax,
            { y: -offset },
            {
              y: offset,
              ease: 'none',
              scrollTrigger: {
                trigger: primaryParallax.closest('.au-image-frame') ?? root,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          )
        }

        if (secondaryParallax && animation.secondaryParallaxPx > 0 && isDesktop) {
          const secOffset = Math.round(animation.secondaryParallaxPx * intensity)
          gsap.fromTo(
            secondaryParallax,
            { y: secOffset },
            {
              y: -secOffset,
              ease: 'none',
              scrollTrigger: {
                trigger: secondaryParallax.closest('.au-image-frame') ?? root,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          )
        }
      }

      // Stage 5: Oversized 05 reveal
      if (animation.enableNumberAnimation && numberEl) {
        if (isInOrAboveViewport(numberEl)) {
          gsap.set(numberEl, { yPercent: 0, opacity: 1 })
        } else {
          gsap.fromTo(
            numberEl,
            { yPercent: 105, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.75,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: numberEl,
                start: 'top 90%',
                once: true,
              },
            },
          )
        }
      }

      // Stage 6: Geometric brand shapes (gentle drift paused outside viewport)
      if (animation.enableGeometricAnimation && geoEls.length > 0 && !isMobile) {
        geoEls.forEach((geo, idx) => {
          const shape = geo.dataset.auGeo
          const tween = gsap.to(geo, {
            rotation: shape === 'circle' ? 0 : idx % 2 === 0 ? 12 : -12,
            y: idx % 2 === 0 ? -8 : 8,
            scale: shape === 'circle' ? 1.07 : 1,
            duration: 3.6 + idx * 0.55,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            paused: true,
          })
          ambientTweens.push(tween)
        })
      }

      // Stage 7: Fine-pointer magnetic CTA button
      if (animation.enableMagneticCta && isDesktop && isFinePointer) {
        const range = Math.max(0, Math.min(14, animation.magneticIntensityPx))
        magneticEls.forEach((wrapper) => {
          const btn = wrapper.querySelector<HTMLElement>('.au-cta-button')
          if (!btn || range <= 0) return

          const xTo = gsap.quickTo(btn, 'x', { duration: 0.32, ease: 'power3.out' })
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.32, ease: 'power3.out' })

          const onMove = (e: PointerEvent) => {
            const rect = wrapper.getBoundingClientRect()
            const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
            const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
            xTo(Math.max(-1, Math.min(1, relX)) * range)
            yTo(Math.max(-1, Math.min(1, relY)) * range)
          }

          const onLeave = () => {
            xTo(0)
            yTo(0)
          }

          wrapper.addEventListener('pointermove', onMove)
          wrapper.addEventListener('pointerleave', onLeave)
          cleanupCallbacks.push(() => {
            wrapper.removeEventListener('pointermove', onMove)
            wrapper.removeEventListener('pointerleave', onLeave)
          })
        })
      }
    },
    root,
  )

  // Viewport IntersectionObserver to pause continuous geometric tweens when offscreen
  let observer: IntersectionObserver | null = null
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        for (const tween of ambientTweens) {
          if (entry.isIntersecting) {
            tween.play()
          } else {
            tween.pause()
          }
        }
      },
      { rootMargin: '80px 0px' },
    )
    observer.observe(root)
  } else {
    for (const tween of ambientTweens) tween.play()
  }

  ScrollTrigger.refresh()

  return () => {
    if (observer) observer.disconnect()
    for (const cb of cleanupCallbacks) cb()
    for (const tween of ambientTweens) tween.kill()
    mm.revert()
  }
}
