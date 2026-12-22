import { useEffect, useMemo, useRef } from 'react'
import { gsap } from '../../../animation/studio'
import { formatStatisticValue } from '../../../config/sections/resultsImpact.config'
import type { ImpactAnimationMode, ImpactStatisticItem } from '../../../types/cms'

interface AnimatedCounterProps {
  item: ImpactStatisticItem
  value: number
  startValue: number
  durationSec: number
  ease: string
  mode: Exclude<ImpactAnimationMode, 'rolling'>
  replayOnScroll: boolean
  enabled: boolean
  reducedMotion: boolean
}

export function AnimatedCounter({
  item,
  value,
  startValue,
  durationSec,
  ease,
  mode,
  replayOnScroll,
  enabled,
  reducedMotion,
}: AnimatedCounterProps) {
  const displayRef = useRef<HTMLSpanElement>(null)

  const formatOpts = useMemo(
    () => ({
      prefix: item.prefix,
      suffix: item.suffix,
      decimals: item.decimals,
      padDigits: item.padDigits,
      compactFormat: item.compactFormat,
    }),
    [item.prefix, item.suffix, item.decimals, item.padDigits, item.compactFormat],
  )

  const finalLabel = useMemo(() => formatStatisticValue(value, formatOpts), [value, formatOpts])

  useEffect(() => {
    const el = displayRef.current
    if (!el) return

    if (!enabled || reducedMotion || mode === 'static') {
      el.textContent = finalLabel
      return
    }

    const ctx = gsap.context(() => {
      if (mode === 'fade') {
        el.textContent = finalLabel
        gsap.from(el, {
          opacity: 0,
          y: 16,
          duration: Math.min(1.1, durationSec),
          ease,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: !replayOnScroll,
            toggleActions: replayOnScroll ? 'play none none reset' : 'play none none none',
          },
        })
        return
      }

      const proxy = { val: startValue }
      el.textContent = formatStatisticValue(startValue, formatOpts)

      gsap.to(proxy, {
        val: value,
        duration: durationSec,
        ease,
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: !replayOnScroll,
          toggleActions: replayOnScroll ? 'restart none none reset' : 'play none none none',
        },
        onUpdate: () => {
          el.textContent = formatStatisticValue(proxy.val, formatOpts)
        },
        onComplete: () => {
          el.textContent = finalLabel
        },
      })
    }, el)

    return () => ctx.revert()
  }, [value, startValue, durationSec, ease, mode, replayOnScroll, enabled, reducedMotion, finalLabel, formatOpts])

  return (
    <span className="ri-number-wrap">
      <span className="sr-only">{finalLabel}</span>
      <span ref={displayRef} className="ri-number" aria-hidden="true">
        {finalLabel}
      </span>
    </span>
  )
}
