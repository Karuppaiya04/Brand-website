import { gsap } from '../../animation/studio'

export function heroMotion(root: HTMLElement, compact: boolean) {
  const intro = gsap.timeline({ defaults: { duration: compact ? 0.36 : 0.54, ease: 'power3.out' } })
  intro
    .from('.hero-line > span', { yPercent: 45, opacity: 0.72, stagger: 0.06, clearProps: 'transform,opacity' }, 0)
    .from(
      '.hero-fan-card',
      {
        y: compact ? 12 : 20,
        opacity: 0.8,
        scale: 0.94,
        stagger: { amount: 0.16, from: 'center' },
        clearProps: 'opacity,scale',
      },
      0.05,
    )
    .from(
      '.hero-tag',
      {
        opacity: 0.72,
        scale: 0.88,
        y: 8,
        stagger: 0.05,
        clearProps: 'transform,opacity,scale',
      },
      0.14,
    )
    .from('.hero-description, .hero-controls', { opacity: 0.85, y: 12, stagger: 0.06, clearProps: 'transform,opacity' }, 0.16)

  const tagFloat = gsap.to('.hero-tag', {
    y: -4,
    duration: 2.2,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
    stagger: 0.45,
  })

  if (compact) {
    return () => {
      tagFloat.kill()
    }
  }

  const tags = Array.from(root.querySelectorAll<HTMLElement>('[data-depth]')).map((el) => ({
    x: gsap.quickTo(el, 'x', { duration: 0.65, ease: 'power2.out' }),
    y: gsap.quickTo(el, 'y', { duration: 0.65, ease: 'power2.out' }),
    depth: Number(el.dataset.depth) || 14,
  }))

  function move(e: PointerEvent) {
    if (e.pointerType === 'touch') return
    if (e.target instanceof Element && e.target.closest('.ics-header')) return
    const headerBottom = document.querySelector<HTMLElement>('.ics-header')?.getBoundingClientRect().bottom ?? 0
    if (e.clientY <= headerBottom) return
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

  window.addEventListener('pointermove', move, { passive: true })
  root.addEventListener('pointerleave', reset)
  return () => {
    tagFloat.kill()
    window.removeEventListener('pointermove', move)
    root.removeEventListener('pointerleave', reset)
  }
}
