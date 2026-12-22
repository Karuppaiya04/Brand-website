import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../animation/studio'

type MotionSetup<T extends HTMLElement> = (root: T, compact: boolean) => void | (() => void)

// Pass a stable setup function. Any returned cleanup runs on breakpoint changes and unmount.
export function useStudioMotion<T extends HTMLElement>(setup: MotionSetup<T>) {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const media = gsap.matchMedia(root)
    media.add({
      motion: '(prefers-reduced-motion: no-preference)',
      desktop: '(min-width: 64rem) and (hover: hover) and (pointer: fine)',
    }, ({ conditions }) => {
      if (!conditions?.motion) return
      return setup(root, !conditions.desktop)
    })
    return () => media.revert()
  }, [setup])
  return ref
}
