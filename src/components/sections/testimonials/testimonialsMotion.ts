import { gsap, ScrollTrigger } from '../../../animation/studio'
import type { TestimonialsAnimationSettings } from '../../../types/cms'

function isInOrAboveViewport(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect()
  const vh = window.innerHeight || 900
  return rect.top < vh * 0.92
}

export function initTestimonialsEntrance(
  root: HTMLElement,
  animation: TestimonialsAnimationSettings,
): () => void {
  const headingLines = Array.from(
    root.querySelectorAll<HTMLElement>('[data-tm-heading-line]'),
  )
  const descEl = root.querySelector<HTMLElement>('[data-tm-entrance="desc"]')
  const activePortrait = root.querySelector<HTMLElement>(
    '[data-tm-entrance="active-portrait"]',
  )
  const quoteMark = root.querySelector<HTMLElement>('[data-tm-entrance="quote-mark"]')
  const quoteText = root.querySelector<HTMLElement>('[data-tm-entrance="quote-text"]')
  const clientDetails = root.querySelector<HTMLElement>(
    '[data-tm-entrance="client-details"]',
  )
  const nextPortrait = root.querySelector<HTMLElement>(
    '[data-tm-entrance="next-portrait"]',
  )
  const navBar = root.querySelector<HTMLElement>('[data-tm-entrance="navigation"]')
  const geoEls = Array.from(root.querySelectorAll<HTMLElement>('[data-tm-geo]'))

  const entranceTargets = [
    ...headingLines,
    descEl,
    activePortrait,
    quoteMark,
    quoteText,
    clientDetails,
    nextPortrait,
    navBar,
  ].filter((el): el is HTMLElement => Boolean(el))

  const settleImmediate = () => {
    gsap.set(entranceTargets, { clearProps: 'transform,opacity,clipPath' })
  }

  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches

  if (!animation.enabled || prefersReduced) {
    settleImmediate()
    return () => {}
  }

  const ambientTweens: gsap.core.Tween[] = []
  const mm = gsap.matchMedia()

  mm.add(
    {
      desktop: '(min-width: 1024px)',
      mobile: '(max-width: 767px)',
    },
    (context) => {
      const isMobile = Boolean(context.conditions?.mobile)
      if (isMobile && !animation.mobileEnabled) {
        settleImmediate()
        return
      }

      if (animation.enableEntrance && !isInOrAboveViewport(root)) {
        if (headingLines.length > 0) gsap.set(headingLines, { yPercent: 108, opacity: 0 })
        if (descEl) gsap.set(descEl, { y: 16, opacity: 0 })
        if (activePortrait) {
          gsap.set(activePortrait, {
            clipPath: 'inset(12% 0% 0% 0%)',
            opacity: 0.25,
            scale: 1.04,
          })
        }
        if (quoteMark) gsap.set(quoteMark, { scale: 0.72, opacity: 0 })
        if (quoteText) gsap.set(quoteText, { y: 18, opacity: 0 })
        if (clientDetails) gsap.set(clientDetails, { y: 14, opacity: 0 })
        if (nextPortrait) gsap.set(nextPortrait, { x: 24, opacity: 0 })
        if (navBar) gsap.set(navBar, { y: 12, opacity: 0 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: 'top 82%',
            once: true,
          },
        })

        if (headingLines.length > 0) {
          tl.to(headingLines, {
            yPercent: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
          })
        }

        if (descEl) {
          tl.to(descEl, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, '-=0.35')
        }

        if (activePortrait) {
          tl.to(
            activePortrait,
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              scale: 1,
              duration: 0.75,
              ease: 'power3.out',
            },
            '-=0.35',
          )
        }

        if (quoteMark) {
          tl.to(quoteMark, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.4)' }, '-=0.55')
        }

        if (quoteText) {
          tl.to(quoteText, { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, '-=0.45')
        }

        if (clientDetails) {
          tl.to(clientDetails, { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }, '-=0.35')
        }

        if (nextPortrait) {
          tl.to(nextPortrait, { x: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, '-=0.45')
        }

        if (navBar) {
          tl.to(navBar, { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }, '-=0.35')
        }
      } else {
        settleImmediate()
      }

      if (animation.enableGeometricAnimation && geoEls.length > 0 && !isMobile) {
        geoEls.forEach((geo, idx) => {
          const shape = geo.dataset.tmGeo
          const tween = gsap.to(geo, {
            rotation: shape === 'circle' ? 0 : idx % 2 === 0 ? 10 : -10,
            y: idx % 2 === 0 ? -7 : 7,
            scale: shape === 'circle' ? 1.07 : 1,
            duration: 3.8 + idx * 0.6,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            paused: true,
          })
          ambientTweens.push(tween)
        })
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
        for (const t of ambientTweens) {
          if (entry.isIntersecting) {
            t.play()
          } else {
            t.pause()
          }
        }
      },
      { rootMargin: '80px 0px' },
    )
    observer.observe(root)
  } else {
    for (const t of ambientTweens) t.play()
  }

  ScrollTrigger.refresh()

  return () => {
    observer?.disconnect()
    for (const t of ambientTweens) t.kill()
    mm.revert()
  }
}

interface RunTransitionParams {
  stageRoot: HTMLElement
  direction: 1 | -1
  animation: TestimonialsAnimationSettings
}

export function runTestimonialsTransition({
  stageRoot,
  direction,
  animation,
}: RunTransitionParams): gsap.core.Timeline | null {
  const activeOutgoing = stageRoot.querySelector<HTMLElement>('[data-tm-active-outgoing]')
  const activeIncoming = stageRoot.querySelector<HTMLElement>('[data-tm-active-incoming]')
  const nextOutgoing = stageRoot.querySelector<HTMLElement>('[data-tm-next-outgoing]')
  const nextIncoming = stageRoot.querySelector<HTMLElement>('[data-tm-next-incoming]')
  const quoteMark = stageRoot.querySelector<HTMLElement>('[data-tm-quote-mark]')
  const quoteLines = Array.from(stageRoot.querySelectorAll<HTMLElement>('[data-tm-quote-line]'))
  const clientDetails = stageRoot.querySelector<HTMLElement>('[data-tm-client-details]')

  // Guarantee entrance targets stay visible if user triggered carousel before scroll trigger fired
  const entranceTargets = stageRoot.querySelectorAll<HTMLElement>('[data-tm-entrance]')
  gsap.set(entranceTargets, { opacity: 1, clearProps: 'transform,clipPath' })

  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches
  const isMobile = window.matchMedia('(max-width: 767px)').matches
  const shouldAnimate =
    animation.enabled &&
    animation.enablePortraitTransition &&
    (!isMobile || animation.mobileEnabled) &&
    !prefersReduced

  if (!shouldAnimate) {
    if (activeOutgoing) activeOutgoing.style.display = 'none'
    if (nextOutgoing) nextOutgoing.style.display = 'none'
    gsap.set(
      [activeIncoming, nextIncoming, quoteMark, ...quoteLines, clientDetails].filter(
        Boolean,
      ),
      { clearProps: 'transform,opacity,clipPath,filter' },
    )
    return null
  }

  const portraitDur = animation.portraitTransitionDurationSec
  const quoteDur = animation.quoteTransitionDurationSec
  const tl = gsap.timeline()

  // Active Portrait Outgoing + FLIP-style Incoming glide
  if (activeOutgoing) {
    tl.fromTo(
      activeOutgoing,
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        x: 0,
        scale: 1,
        opacity: 1,
      },
      {
        clipPath:
          direction === 1 ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)',
        x: -direction * 28,
        scale: 0.94,
        opacity: 0,
        duration: portraitDur * 0.88,
        ease: 'power3.inOut',
        onComplete: () => {
          activeOutgoing.style.display = 'none'
        },
      },
      0,
    )
  }

  if (activeIncoming) {
    const startClip =
      direction === 1 ? 'inset(5% 0% 5% 18%)' : 'inset(5% 18% 5% 0%)'
    const startFilter = animation.grayscaleInactive
      ? 'grayscale(70%)'
      : 'grayscale(0%)'

    tl.fromTo(
      activeIncoming,
      {
        x: direction * 54,
        scale: 0.86,
        clipPath: startClip,
        opacity: 0.88,
        filter: startFilter,
      },
      {
        x: 0,
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
        filter: 'grayscale(0%)',
        duration: portraitDur,
        ease: 'power3.out',
      },
      0.04,
    )
  }

  // Next Preview Outgoing & Opposite-Side Entry
  if (nextOutgoing) {
    tl.to(
      nextOutgoing,
      {
        x: -direction * 28,
        scale: 0.9,
        opacity: 0,
        duration: portraitDur * 0.65,
        ease: 'power2.inOut',
        onComplete: () => {
          nextOutgoing.style.display = 'none'
        },
      },
      0,
    )
  }

  if (nextIncoming) {
    tl.fromTo(
      nextIncoming,
      {
        x: direction * 38,
        scale: 0.9,
        opacity: 0.15,
      },
      {
        x: 0,
        scale: 1,
        opacity: 1,
        duration: portraitDur * 0.92,
        ease: 'power3.out',
      },
      0.08,
    )
  }

  // Synchronized Quote Mark + Staggered Quote Reveal + Client Attribution
  if (quoteMark) {
    tl.fromTo(
      quoteMark,
      { scale: 0.72, opacity: 0, x: direction * 12 },
      { scale: 1, opacity: 1, x: 0, duration: quoteDur * 0.75, ease: 'back.out(1.3)' },
      0.06,
    )
  }

  if (quoteLines.length > 0) {
    const cappedStagger = Math.min(animation.textStaggerSec, 0.08)
    tl.fromTo(
      quoteLines,
      { yPercent: 32, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: quoteDur,
        stagger: cappedStagger,
        ease: 'power3.out',
      },
      0.1,
    )
  }

  if (clientDetails) {
    tl.fromTo(
      clientDetails,
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: quoteDur * 0.85, ease: 'power2.out' },
      0.18,
    )
  }

  return tl
}
