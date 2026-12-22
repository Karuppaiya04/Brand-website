import { useEffect, useMemo, useRef } from 'react'
import { gsap } from '../../../animation/studio'
import { formatStatisticValue } from '../../../config/sections/resultsImpact.config'
import type { ImpactStatisticItem } from '../../../types/cms'

interface RollingNumberProps {
  item: ImpactStatisticItem
  value: number
  durationSec: number
  ease: string
  replayOnScroll: boolean
  enabled: boolean
  reducedMotion: boolean
}

const DIGIT_STRIP = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

export function RollingNumber({
  item,
  value,
  durationSec,
  ease,
  replayOnScroll,
  enabled,
  reducedMotion,
}: RollingNumberProps) {
  const rootRef = useRef<HTMLSpanElement>(null)

  const formatted = useMemo(
    () =>
      formatStatisticValue(value, {
        prefix: item.prefix,
        suffix: item.suffix,
        decimals: item.decimals,
        padDigits: item.padDigits,
        compactFormat: item.compactFormat,
      }),
    [value, item.prefix, item.suffix, item.decimals, item.padDigits, item.compactFormat],
  )

  const chars = useMemo(() => Array.from(formatted), [formatted])
  const shouldRoll = enabled && !reducedMotion

  useEffect(() => {
    const root = rootRef.current
    if (!root || !shouldRoll) return

    const ctx = gsap.context(() => {
      const reels = Array.from(root.querySelectorAll<HTMLElement>('.ri-digit-reel'))
      reels.forEach((reel, idx) => {
        const targetDigit = Number(reel.dataset.target ?? '0')
        const startYPercent = targetDigit === 0 ? -30 : 0
        const targetYPercent = -(targetDigit * 10)
        gsap.fromTo(
          reel,
          { yPercent: startYPercent },
          {
            yPercent: targetYPercent,
            duration: Math.max(0.75, durationSec * 0.9),
            delay: idx * 0.08,
            ease,
            scrollTrigger: {
              trigger: root,
              start: 'top 90%',
              once: !replayOnScroll,
              toggleActions: replayOnScroll ? 'restart none none reset' : 'play none none none',
            },
          },
        )
      })
    }, root)

    return () => ctx.revert()
  }, [shouldRoll, formatted, durationSec, ease, replayOnScroll])

  if (!shouldRoll) {
    return <span className="ri-number">{formatted}</span>
  }

  return (
    <span className="ri-number-wrap">
      <span className="sr-only">{formatted}</span>
      <span ref={rootRef} className="ri-number ri-rolling" aria-hidden="true">
        {chars.map((char, idx) => {
          const isDigit = char >= '0' && char <= '9'
          if (!isDigit) {
            return (
              <span key={`${idx}-${char}`} className="ri-char-static">
                {char}
              </span>
            )
          }
          return (
            <span key={`${idx}-${char}`} className="ri-digit-window">
              <span className="ri-digit-reel" data-target={char}>
                {DIGIT_STRIP.map((d) => (
                  <span key={d} className="ri-digit-cell">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
