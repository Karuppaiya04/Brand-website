import { useEffect, useRef } from 'react'
import { Play } from 'lucide-react'
import { gsap } from '../../../animation/studio'

interface MagneticPlayButtonProps {
  label: string
  disabled: boolean
  enableMagnetic: boolean
  magneticIntensityPx: number
  isMobile: boolean
  reducedMotion: boolean
  onOpen: (triggerEl: HTMLButtonElement | null) => void
}

export function MagneticPlayButton({
  label,
  disabled,
  enableMagnetic,
  magneticIntensityPx,
  isMobile,
  reducedMotion,
  onOpen,
}: MagneticPlayButtonProps) {
  const zoneRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const zone = zoneRef.current
    const btn = btnRef.current
    if (!zone || !btn || disabled || !enableMagnetic || isMobile || reducedMotion) return

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!canHover) return

    const qx = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' })
    const qy = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' })

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const rect = zone.getBoundingClientRect()
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2
      const maxShift = Math.min(20, magneticIntensityPx)
      qx(Math.max(-maxShift, Math.min(maxShift, dx * maxShift)))
      qy(Math.max(-maxShift, Math.min(maxShift, dy * maxShift)))
    }

    const onLeave = () => {
      qx(0)
      qy(0)
    }

    zone.addEventListener('pointermove', onMove)
    zone.addEventListener('pointerleave', onLeave)
    return () => {
      zone.removeEventListener('pointermove', onMove)
      zone.removeEventListener('pointerleave', onLeave)
    }
  }, [disabled, enableMagnetic, magneticIntensityPx, isMobile, reducedMotion])

  if (disabled) {
    return (
      <div className="sr-play-fallback" role="status">
        Showreel video source unavailable
      </div>
    )
  }

  return (
    <div ref={zoneRef} className="sr-play-zone">
      <button
        ref={btnRef}
        type="button"
        className="sr-play-btn"
        aria-label={label || 'Play showreel'}
        aria-haspopup="dialog"
        onClick={() => onOpen(btnRef.current)}
      >
        <span className="sr-play-ring" aria-hidden="true" />
        <span className="sr-play-icon" aria-hidden="true">
          <Play size={26} fill="currentColor" />
        </span>
      </button>
      {label && <span className="sr-play-caption">{label}</span>}
    </div>
  )
}
