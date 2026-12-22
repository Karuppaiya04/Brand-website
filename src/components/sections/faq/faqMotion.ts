import { gsap, ScrollTrigger } from '../../../animation/studio'
import type { FaqAnimationSettings } from '../../../types/cms'

function isInOrAboveViewport(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect()
  const vh = window.innerHeight || 900
  return rect.top < vh * 0.92
}

export function initFaqMotion(
  root: HTMLElement,
  animation: FaqAnimationSettings,
): () => void {
  const headingLines = Array.from(
    root.querySelectorAll<HTMLElement>('[data-faq-heading-line]'),
  )
  const descEl = root.querySelector<HTMLElement>('[data-faq-entrance="desc"]')
  const ctaEl = root.querySelector<HTMLElement>('[data-faq-entrance="cta"]')
  const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-faq-row]'))
  const geoEls = Array.from(root.querySelectorAll<HTMLElement>('[data-faq-geo]'))

  const settleImmediate = () => {
    gsap.set([...headingLines, descEl, ctaEl, ...rows].filter(Boolean), {
      clearProps: 'transform,opacity',
    })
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
        if (ctaEl) gsap.set(ctaEl, { y: 14, opacity: 0 })
        if (rows.length > 0) gsap.set(rows, { y: 18, opacity: 0 })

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
            duration: animation.durationSec,
            stagger: 0.09,
            ease: 'power3.out',
          })
        }

        if (descEl) {
          tl.to(descEl, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, '-=0.35')
        }

        if (rows.length > 0) {
          tl.to(
            rows,
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              stagger: animation.staggerSec,
              ease: 'power2.out',
            },
            '-=0.35',
          )
        }

        if (ctaEl) {
          tl.to(ctaEl, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, '-=0.45')
        }
      } else {
        settleImmediate()
      }

      if (animation.enableGeometricAnimation && geoEls.length > 0 && !isMobile) {
        geoEls.forEach((geo, idx) => {
          const shape = geo.dataset.faqGeo
          const tween = gsap.to(geo, {
            rotation: shape === 'circle' ? 0 : idx % 2 === 0 ? 10 : -10,
            y: idx % 2 === 0 ? -6 : 6,
            scale: shape === 'circle' ? 1.06 : 1,
            duration: 3.6 + idx * 0.5,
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
          if (entry.isIntersecting) t.play()
          else t.pause()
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
