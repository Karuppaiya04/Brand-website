import { gsap, ScrollTrigger } from '../../animation/studio'
import type { FooterConfig } from '../../config/sections/footer.config'

export function footerMotion(root: HTMLElement, compact: boolean, a: FooterConfig['animation']) {
  if (compact && !a.mobile) return
  const art = root.querySelector<HTMLElement>('.ft-art')
  const cleanup: (() => void)[] = []
  if (a.entrance) {
    if (root.querySelector('.ft-intro-line')) gsap.from(root.querySelectorAll('.ft-intro-line'), {
      y: compact ? 8 : 22, opacity: .3, stagger: .08, duration: .62, ease: 'power3.out',
      scrollTrigger: { trigger: root, start: 'top 96%', once: true },
    })
    if (root.querySelector('.ft-column')) gsap.from(root.querySelectorAll('.ft-column'), {
      y: 12, stagger: a.stagger, duration: .5, ease: 'power3.out',
      scrollTrigger: { trigger: root, start: 'top 88%', once: true },
    })
  }
  if (a.curtain && !compact && innerHeight >= 680) {
    gsap.from(root.querySelector('.ft-wrap'), {
      y: a.curtainDepth, ease: 'none',
      scrollTrigger: { trigger: root, start: 'top bottom', end: 'top 68%', scrub: true },
    })
  }
  if (art) {
    const logo = art.querySelector('.ft-mark')
    const shapes = art.querySelectorAll('.ft-shape')
    const d = a.duration * (compact ? .68 : 1)
    const tl = gsap.timeline({ scrollTrigger: { trigger: art, start: 'top 98%', once: true } })
    if (a.entrance) tl.from(art, { clipPath: 'inset(0 0 100%)', ease: 'power3.out', duration: d * .55, clearProps: 'clipPath' }, 0)
    if (shapes.length && a.geometric) tl.from(shapes, {
      scale: .74, rotation: -a.rotation, opacity: 0, duration: .42 * d, stagger: .04 * d, ease: 'power3.out',
    }, .08 * d)
    if (logo && a.mask) tl.from(logo, {
      yPercent: 8, scale: .96, clipPath: 'inset(100% 0 0)', duration: .58 * d, ease: 'power3.out', clearProps: 'transform,clipPath',
    }, .14 * d)
    const legal = root.querySelector('.ft-legal')
    if (legal && a.entrance) tl.from(legal, { y: 8, opacity: .5, duration: .3 * d }, .7 * d)
    if (shapes.length && a.geometric && !compact) {
      gsap.to(shapes, { y: (i: number) => (i % 2 ? 1 : -1) * a.parallax, ease: 'none',
        scrollTrigger: { trigger: art, start: 'top bottom', end: 'bottom bottom', scrub: true } })
    }
    const observer = new IntersectionObserver(([entry]) => art.classList.toggle('in-view', entry.isIntersecting))
    observer.observe(art)
    cleanup.push(() => { observer.disconnect(); art.classList.remove('in-view') })
  }
  if (!compact) {
    root.querySelectorAll<HTMLElement>('[data-magnet]').forEach(el => {
      const x = gsap.quickTo(el, 'x', { duration: .32 })
      const y = gsap.quickTo(el, 'y', { duration: .32 })
      const move = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return
        const b = el.getBoundingClientRect()
        x((e.clientX - b.left - b.width / 2) * .15)
        y((e.clientY - b.top - b.height / 2) * .15)
      }
      const reset = () => { x(0); y(0) }
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerleave', reset)
      cleanup.push(() => {
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerleave', reset)
      })
    })
  }
  const resize = new ResizeObserver(() => ScrollTrigger.refresh(true))
  resize.observe(root)
  return () => { resize.disconnect(); cleanup.forEach(fn => fn()) }
}

