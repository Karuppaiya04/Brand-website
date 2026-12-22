import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(ScrollTrigger)

export function useStudioMotion() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ anchors: true, autoRaf: true, lerp: .14 })
      lenis.on('scroll', ScrollTrigger.update)
      const intro = gsap.timeline({ defaults: { ease: 'power3.out', duration: .85 } })
      intro.from('.intro', { y: 32, opacity: 0, stagger: .08 })
        .from('.art', { opacity: 0, scale: .4, rotate: -24, stagger: .08, ease: 'back.out(1.45)' }, .15)
        .from('.draw path', { strokeDashoffset: 1, stagger: .08 }, .55)
      gsap.utils.toArray<HTMLElement>('.reveal').forEach(el => {
        gsap.from(el, { y: 36, opacity: 0, duration: .75, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 95%', once: true } })
      })
      gsap.to('.scene', {yPercent: 14, ease:'none', scrollTrigger:{
        trigger: '.hero', start:'top top', end:'bottom top', scrub:true,
      }})
      return () => lenis.destroy()
    })
    media.add('(pointer:fine) and (prefers-reduced-motion:no-preference)', () => {
      const hero = document.querySelector<HTMLElement>('.hero')!
      const layers = Array.from(hero.querySelectorAll('.float')).map((el, i) => ({
        x: gsap.quickTo(el,'x',{duration:.7}), y: gsap.quickTo(el,'y',{duration:.7}),
        strength: i % 2 ? -22 : 16
      }))
      function move(e: PointerEvent) {
        const bounds = hero.getBoundingClientRect()
        layers.forEach(({x,y,strength}) => {
          x(((e.clientX-bounds.left)/bounds.width-.5)*strength)
          y(((e.clientY-bounds.top)/bounds.height-.5)*strength)
        })
      }
      hero.addEventListener('pointermove',move)
      return () => hero.removeEventListener('pointermove',move)
    })
    return () => media.revert()
  }, [])
}
