import { gsap } from '../../animation/studio'

export function heroMotion(root: HTMLElement, compact: boolean) {
  const intro = gsap.timeline({ defaults: { duration: compact ? 0.32 : 0.48, ease: 'power3.out' } })
  intro
    .from('.hero-line > span', { yPercent: 42, opacity: 0.75, stagger: 0.05, clearProps: 'transform,opacity' }, 0)
    .from(
      '.hero-fan-card',
      {
        y: compact ? 10 : 16,
        opacity: 0.82,
        scale: 0.96,
        stagger: { amount: 0.14, from: 'center' },
        clearProps: 'opacity,scale',
      },
      0.06,
    )
    .from(
      '.hero-tag',
      {
        opacity: 0.75,
        scale: 0.9,
        y: 6,
        stagger: 0.05,
        clearProps: 'transform,opacity,scale',
      },
      0.14,
    )
    .from('.hero-description, .hero-controls', { opacity: 0.85, y: 10, stagger: 0.05, clearProps: 'transform,opacity' }, 0.16)

  if (compact) return

  const tags = Array.from(root.querySelectorAll<HTMLElement>('[data-depth]')).map((el) => ({
    x: gsap.quickTo(el, 'x', { duration: 0.65, ease: 'power2.out' }),
    y: gsap.quickTo(el, 'y', { duration: 0.65, ease: 'power2.out' }),
    depth: Number(el.dataset.depth) || 12,
  }))

  function move(e: PointerEvent) {
    if (e.pointerType === 'touch') return
    const rect = root.getBoundingClientRect()
    for (const tag of tags) {
      tag.x(((e.clientX - rect.left) / rect.width - 0.5) * tag.depth)
      tag.y(((e.clientY - rect.top) / rect.height - 0.5) * tag.depth)
    }
  }

  function reset() {
    for (const tag of tags) {
      tag.x(0)
      tag.y(0)
    }
  }

  root.addEventListener('pointermove', move)
  root.addEventListener('pointerleave', reset)
  return () => {
    root.removeEventListener('pointermove', move)
    root.removeEventListener('pointerleave', reset)
  }
}
