import { useEffect } from 'react'
import Lenis from 'lenis'

export function useSmoothScroll() {
  useEffect(() => {
    const desktop = window.matchMedia(
      '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
    )
    let scroll: Lenis | undefined
    function sync() {
      scroll?.destroy()
      scroll = desktop.matches
        ? new Lenis({ autoRaf: true, anchors: true, lerp: 0.13, syncTouch: false })
        : undefined
    }
    sync()
    desktop.addEventListener('change', sync)
    return () => {
      desktop.removeEventListener('change', sync)
      scroll?.destroy()
    }
  }, [])
}
