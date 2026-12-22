import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { Pause, Play } from 'lucide-react'
import { gsap, ScrollTrigger } from '../../animation/studio'
import { resolveSafeColor } from '../../config/sections/trustedBrands.config'
import {
  resolveMarqueeColors,
  sanitizeTypographyMarqueeConfig,
} from '../../config/sections/typographyMarquee.config'
import type {
  MarqueeBandItem,
  TypographyMarqueeRowConfig,
  TypographyMarqueeSectionConfig,
} from '../../types/cms'
import { BrandGeometricShape } from '../ui/BrandGeometricShape'
import './TypographyMarqueeSection.css'

export interface TypographyMarqueeSectionProps {
  config?: Partial<TypographyMarqueeSectionConfig>
}

interface MarqueeTextItemProps {
  item: MarqueeBandItem
  animateShapes: boolean
}

function MarqueeTextItem({ item, animateShapes }: MarqueeTextItemProps) {
  const customTextColor = item.textColor
    ? resolveSafeColor(item.textColor, '#FFFFFF')
    : undefined
  const separatorColor = item.separatorColor
    ? resolveSafeColor(item.separatorColor, '#DAFF55')
    : undefined

  return (
    <li className="tm-item">
      <span
        className="tm-word"
        data-mode={item.styleMode}
        style={
          customTextColor
            ? ({ '--tm-item-color': customTextColor } as CSSProperties)
            : undefined
        }
      >
        {item.text}
      </span>
      <BrandGeometricShape
        shape={item.separatorShape}
        color={separatorColor}
        customMedia={item.customSeparator}
        animate={animateShapes}
      />
    </li>
  )
}

interface MarqueeRowProps {
  row: TypographyMarqueeRowConfig
  copiesPerHalf: number
  animateShapes: boolean
  setEntranceRef: (el: HTMLDivElement | null) => void
  setTrackRef: (el: HTMLDivElement | null) => void
  setSampleRef: (el: HTMLUListElement | null) => void
  setHalfRef: (el: HTMLDivElement | null) => void
}

function MarqueeRow({
  row,
  copiesPerHalf,
  animateShapes,
  setEntranceRef,
  setTrackRef,
  setSampleRef,
  setHalfRef,
}: MarqueeRowProps) {
  const visibleItems = useMemo(
    () =>
      row.items
        .filter((i) => i.visible && Boolean(i.text.trim()))
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [row.items],
  )

  if (visibleItems.length === 0) return null

  const copyIndexes = Array.from({ length: copiesPerHalf }, (_, idx) => idx)

  return (
    <div ref={setEntranceRef} className="tm-row-entrance" data-direction={row.direction}>
      <div ref={setTrackRef} className="tm-row-track">
        {[0, 1].map((halfIndex) => (
          <div
            key={halfIndex}
            ref={halfIndex === 0 ? setHalfRef : undefined}
            className="tm-half"
            aria-hidden={halfIndex === 1 || undefined}
          >
            {copyIndexes.map((copyIndex) => {
              const isPrimaryCopy = halfIndex === 0 && copyIndex === 0
              return (
                <ul
                  key={copyIndex}
                  ref={isPrimaryCopy ? setSampleRef : undefined}
                  className="tm-copy"
                  aria-hidden={!isPrimaryCopy || undefined}
                >
                  {visibleItems.map((item) => (
                    <MarqueeTextItem
                      key={`${halfIndex}-${copyIndex}-${item.id}`}
                      item={item}
                      animateShapes={animateShapes}
                    />
                  ))}
                </ul>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

export function TypographyMarqueeSection({ config: rawConfig }: TypographyMarqueeSectionProps) {
  const config = useMemo(() => sanitizeTypographyMarqueeConfig(rawConfig), [rawConfig])

  const visibleRows = useMemo(
    () =>
      config.content.rows
        .filter((r) => r.visible && r.items.some((i) => i.visible))
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [config.content.rows],
  )

  const sectionRef = useRef<HTMLElement>(null)
  const entranceRefs = useRef<Array<HTMLDivElement | null>>([])
  const trackRefs = useRef<Array<HTMLDivElement | null>>([])
  const sampleRefs = useRef<Array<HTMLUListElement | null>>([])
  const halfRefs = useRef<Array<HTMLDivElement | null>>([])
  const tweensRef = useRef<gsap.core.Tween[]>([])
  const velocityProxyRef = useRef({ scale: 1 })

  const [copiesByRow, setCopiesByRow] = useState<number[]>(() => visibleRows.map(() => 2))
  const [halfWidths, setHalfWidths] = useState<number[]>(() => visibleRows.map(() => 1440))
  const [userPaused, setUserPaused] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [inViewport, setInViewport] = useState(true)

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 47.999rem)').matches
      : false,
  )

  useEffect(() => {
    const motionQ = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobileQ = window.matchMedia('(max-width: 47.999rem)')
    const sync = () => {
      setReducedMotion(motionQ.matches)
      setIsMobileViewport(mobileQ.matches)
    }
    sync()
    motionQ.addEventListener('change', sync)
    mobileQ.addEventListener('change', sync)
    return () => {
      motionQ.removeEventListener('change', sync)
      mobileQ.removeEventListener('change', sync)
    }
  }, [])

  const shouldAnimate =
    config.animation.enabled &&
    !reducedMotion &&
    (!isMobileViewport || config.animation.mobileEnabled)

  const recalculateGeometry = useCallback(() => {
    const root = sectionRef.current
    if (!root || !shouldAnimate) return
    const viewportWidth = root.getBoundingClientRect().width
    if (!viewportWidth) return

    const textGap = isMobileViewport ? config.mobile.textGapPx : config.desktop.textGapPx

    const nextCopies: number[] = []
    const nextWidths: number[] = []

    visibleRows.forEach((_, idx) => {
      const sampleEl = sampleRefs.current[idx]
      const halfEl = halfRefs.current[idx]
      const unitWidth = sampleEl?.getBoundingClientRect().width ?? 0
      const halfWidth = halfEl?.getBoundingClientRect().width ?? 0

      const unitSpan = unitWidth + textGap
      const needed = unitSpan > 1 ? Math.max(1, Math.ceil((viewportWidth + textGap) / unitSpan)) : 2
      nextCopies.push(needed)
      nextWidths.push(halfWidth > 10 ? halfWidth : Math.max(viewportWidth, 1200))
    })

    setCopiesByRow((prev) =>
      prev.length === nextCopies.length && prev.every((v, i) => v === nextCopies[i])
        ? prev
        : nextCopies,
    )
    setHalfWidths((prev) =>
      prev.length === nextWidths.length && prev.every((v, i) => Math.abs(v - nextWidths[i]) < 2)
        ? prev
        : nextWidths,
    )
  }, [shouldAnimate, visibleRows, isMobileViewport, config.mobile.textGapPx, config.desktop.textGapPx])

  // Recalculate on resize & font ready
  useEffect(() => {
    if (!shouldAnimate) return
    recalculateGeometry()

    let cancelled = false
    void document.fonts?.ready.then(() => {
      if (!cancelled) recalculateGeometry()
    })

    const observer = new ResizeObserver(recalculateGeometry)
    if (sectionRef.current) observer.observe(sectionRef.current)
    sampleRefs.current.forEach((el) => {
      if (el) observer.observe(el)
    })

    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [shouldAnimate, recalculateGeometry])

  // Pause marquees automatically when scrolled out of viewport
  useEffect(() => {
    const root = sectionRef.current
    if (!root || !shouldAnimate) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInViewport(Boolean(entry?.isIntersecting))
      },
      { threshold: 0.01 },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [shouldAnimate])

  // GSAP entrance + seamless infinite horizontal tracks + scroll velocity response
  useEffect(() => {
    const root = sectionRef.current
    if (!root || !shouldAnimate || visibleRows.length === 0) {
      tweensRef.current = []
      return
    }

    const ctx = gsap.context(() => {
      const createdTweens: gsap.core.Tween[] = []

      if (config.animation.enableEntrance) {
        const entrances = entranceRefs.current.filter((el): el is HTMLDivElement => Boolean(el))
        if (entrances.length > 0) {
          gsap.from(entrances, {
            clipPath: 'inset(0 0 100% 0)',
            opacity: 0,
            y: isMobileViewport ? 14 : 24,
            duration: config.animation.entranceDurationSec,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'clipPath,transform,opacity',
            scrollTrigger: { trigger: root, start: 'top 88%', once: true },
          })
        }
      }

      visibleRows.forEach((row, idx) => {
        const track = trackRefs.current[idx]
        if (!track) return
        const halfWidth = halfWidths[idx] ?? 1440
        const duration = Math.max(8, (halfWidth / 1440) * row.speedSec)
        const fromX = row.direction === 'right' ? -50 : 0
        const toX = row.direction === 'right' ? 0 : -50

        const tween = gsap.fromTo(
          track,
          { xPercent: fromX },
          {
            xPercent: toX,
            duration,
            ease: 'none',
            repeat: -1,
          },
        )
        createdTweens.push(tween)
      })

      tweensRef.current = createdTweens

      // Smooth scroll-velocity boost (desktop only)
      if (!isMobileViewport && config.animation.enableScrollVelocity) {
        const proxy = velocityProxyRef.current
        const applyScale = () => {
          for (const tw of createdTweens) {
            if (!tw.paused()) tw.timeScale(proxy.scale)
          }
        }
        let resetTween: gsap.core.Tween | null = null

        ScrollTrigger.create({
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate(self) {
            const vel = Math.abs(self.getVelocity())
            const boost = 1 + Math.min(2.1, (vel / 1150) * config.animation.scrollVelocityIntensity)
            resetTween?.kill()
            gsap.to(proxy, {
              scale: boost,
              duration: 0.18,
              overwrite: 'auto',
              onUpdate: applyScale,
              onComplete: () => {
                resetTween = gsap.to(proxy, {
                  scale: 1,
                  duration: 0.75,
                  ease: 'power2.out',
                  onUpdate: applyScale,
                })
              },
            })
          },
        })
      }
    }, root)

    return () => {
      tweensRef.current = []
      ctx.revert()
    }
  }, [
    shouldAnimate,
    visibleRows,
    halfWidths,
    isMobileViewport,
    config.animation.enableEntrance,
    config.animation.entranceDurationSec,
    config.animation.enableScrollVelocity,
    config.animation.scrollVelocityIntensity,
  ])

  // Sync play/pause cleanly across viewport visibility, hover, and user toggle
  useEffect(() => {
    const paused = !inViewport || userPaused || (config.animation.pauseOnHover && isHovered)
    for (const tween of tweensRef.current) {
      if (paused) {
        tween.pause()
      } else {
        tween.timeScale(velocityProxyRef.current.scale)
        tween.resume()
      }
    }
  }, [inViewport, userPaused, isHovered, config.animation.pauseOnHover, halfWidths])

  if (
    !config.visible ||
    !config.design.visible ||
    (!config.mobile.visible && isMobileViewport) ||
    (!config.desktop.visible && !isMobileViewport)
  ) {
    return null
  }
  if (visibleRows.length === 0) return null

  const colors = resolveMarqueeColors(config.design)
  const animateShapes =
    config.animation.enableShapeAnimation &&
    !reducedMotion &&
    !userPaused &&
    inViewport

  const sectionStyles = {
    '--tm-bg': colors.bg,
    '--tm-solid-color': colors.solid,
    '--tm-outline-color': colors.outline,
    '--tm-desktop-stroke': `${config.design.outlineWidthPx}px`,
    '--tm-font-family': config.design.fontFamily === 'sans' ? 'var(--font-sans)' : 'var(--font-display)',
    '--tm-font-weight': String(config.design.headingWeight),
    '--tm-letter-spacing': `${config.design.letterSpacingEm}em`,
    '--tm-transform': config.design.textTransform,
    '--tm-edge-fade': `${config.design.edgeFadeWidthPct}%`,
    '--tm-desktop-display': config.desktop.visible ? 'block' : 'none',
    '--tm-mobile-display': config.mobile.visible ? 'block' : 'none',
    '--tm-desktop-font': `${config.desktop.fontSizePx}px`,
    '--tm-desktop-gap': `${config.desktop.textGapPx}px`,
    '--tm-desktop-sep': `${config.desktop.separatorSizePx}px`,
    '--tm-desktop-row-gap': `${config.desktop.rowGapPx}px`,
    '--tm-desktop-pt': `${config.desktop.paddingTop}px`,
    '--tm-desktop-pb': `${config.desktop.paddingBottom}px`,
    '--tm-mobile-font': `${config.mobile.fontSizePx}px`,
    '--tm-mobile-gap': `${config.mobile.textGapPx}px`,
    '--tm-mobile-sep': `${config.mobile.separatorSizePx}px`,
    '--tm-mobile-row-gap': `${config.mobile.rowGapPx}px`,
    '--tm-mobile-pt': `${config.mobile.paddingTop}px`,
    '--tm-mobile-pb': `${config.mobile.paddingBottom}px`,
  } as CSSProperties

  return (
    <section
      id={config.id}
      ref={sectionRef}
      className="tm-section"
      style={sectionStyles}
      aria-label={config.content.ariaLabel}
      data-gradient={config.design.gradientPreset === 'brand' ? 'brand' : 'none'}
      data-edge-fade={config.design.edgeFadeEnabled ? 'true' : 'false'}
      data-has-control={config.animation.showPlayPauseControl ? 'true' : 'false'}
    >
      <div
        className="tm-stage"
        onMouseEnter={() => {
          if (!isMobileViewport && config.animation.pauseOnHover) setIsHovered(true)
        }}
        onMouseLeave={() => setIsHovered(false)}
      >
        {shouldAnimate ? (
          <>
            <div className="tm-viewport">
              {visibleRows.map((row, idx) => (
                <MarqueeRow
                  key={row.id}
                  row={row}
                  copiesPerHalf={copiesByRow[idx] ?? 2}
                  animateShapes={animateShapes}
                  setEntranceRef={(el) => {
                    entranceRefs.current[idx] = el
                  }}
                  setTrackRef={(el) => {
                    trackRefs.current[idx] = el
                  }}
                  setSampleRef={(el) => {
                    sampleRefs.current[idx] = el
                  }}
                  setHalfRef={(el) => {
                    halfRefs.current[idx] = el
                  }}
                />
              ))}
            </div>

            {config.animation.showPlayPauseControl && (
              <button
                type="button"
                className="tm-toggle"
                aria-pressed={userPaused}
                aria-label={
                  userPaused ? 'Play typography marquee' : 'Pause typography marquee'
                }
                title={userPaused ? 'Play typography marquee' : 'Pause typography marquee'}
                onClick={() => setUserPaused((p) => !p)}
              >
                <span>
                  {userPaused ? (
                    <Play size={13} fill="currentColor" aria-hidden="true" />
                  ) : (
                    <Pause size={13} fill="currentColor" aria-hidden="true" />
                  )}
                </span>
              </button>
            )}
          </>
        ) : (
          <div className="tm-static-wrap">
            {visibleRows.map((row) => (
              <ul key={row.id} className="tm-static-row">
                {row.items
                  .filter((i) => i.visible && Boolean(i.text.trim()))
                  .sort((a, b) => a.displayOrder - b.displayOrder)
                  .map((item) => (
                    <MarqueeTextItem key={item.id} item={item} animateShapes={false} />
                  ))}
              </ul>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
