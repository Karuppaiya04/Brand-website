import { gsap } from '../../animation/studio'

export function heroMotion(root: HTMLElement, compact: boolean) {
  const intro = gsap.timeline({ defaults: { duration: compact ? .45 : .7, ease: 'power3.out' } })
  intro.from('.hero-light', { opacity: 0 }, 0)
    .from('.hero-line > span', { yPercent: 115, stagger: .1 }, .08)
    .from('.hero-line em', { xPercent: -16, rotation: -6 }, .42)
    .from('.hero-camera', compact ? { opacity: 0, y: 14 } :
      { clipPath: 'inset(100% 0 0 0)', ease: 'power3.inOut', duration: .85 }, .37)
    .from('.hero-layer', { opacity: 0, scale: .74, rotate: -9, stagger: .045 }, .57)
    .from('.hero-description, .hero-controls, .hero-base', { opacity: 0, y: 16, stagger: .09 }, .81)
  if (compact) return

  const scene = root.querySelector<HTMLElement>('.hero-scene')!
  const button = root.querySelector<HTMLElement>('.hero-start')!
  const layers = Array.from(scene.querySelectorAll<HTMLElement>('[data-depth]')).map(el => ({
    x: gsap.quickTo(el, 'x', { duration: .7, ease: 'power2.out' }),
    y: gsap.quickTo(el, 'y', { duration: .7, ease: 'power2.out' }),
    depth: Number(el.dataset.depth),
  }))
  const bx = gsap.quickTo(button, 'x', { duration: .38 })
  const by = gsap.quickTo(button, 'y', { duration: .38 })
  function move(e: PointerEvent) {
    if (e.pointerType === 'touch') return
    const rect = root.getBoundingClientRect()
    for (const layer of layers) {
      layer.x(((e.clientX - rect.left) / rect.width - .5) * layer.depth)
      layer.y(((e.clientY - rect.top) / rect.height - .5) * layer.depth)
    }
    const bounds = button.parentElement!.getBoundingClientRect()
    const dx = e.clientX - bounds.left - bounds.width / 2
    const dy = e.clientY - bounds.top - bounds.height / 2
    const near = Math.abs(dx) < bounds.width / 2 + 8 && Math.abs(dy) < bounds.height / 2 + 8
    bx(near ? dx * .12 : 0)
    by(near ? dy * .2 : 0)
  }
  function reset() {
    for (const layer of layers) { layer.x(0); layer.y(0) }
    bx(0); by(0)
  }
  root.addEventListener('pointermove', move)
  root.addEventListener('pointerleave', reset)
  gsap.timeline({ scrollTrigger: { trigger: root, scrub: true, start: 'top top', end: 'bottom top' } })
    .to(scene, { yPercent: 10, ease: 'none' }, 0)
    .to('.hero-copy', { yPercent: -5, ease: 'none' }, 0)
  return () => {
    root.removeEventListener('pointermove', move)
    root.removeEventListener('pointerleave', reset)
  }
}
