import { useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import { gsap } from '../../../animation/studio'
import type { FaqAnimationSettings, FaqItemConfig } from '../../../types/cms'

interface FaqAccordionItemProps {
  item: FaqItemConfig
  index: number
  isOpen: boolean
  showNumber: boolean
  animation: FaqAnimationSettings
  onToggle: (id: string) => void
  onNavigateKey: (index: number, key: string) => void
}

export function FaqAccordionItem({
  item,
  index,
  isOpen,
  showNumber,
  animation,
  onToggle,
  onNavigateKey,
}: FaqAccordionItemProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const hasMountedRef = useRef(false)
  const tweenRef = useRef<gsap.core.Timeline | null>(null)

  const buttonId = `faq-btn-${item.id}`
  const panelId = `faq-panel-${item.id}`

  useLayoutEffect(() => {
    const panel = panelRef.current
    const text = textRef.current
    if (!panel || !text) return

    tweenRef.current?.kill()

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const isMobile = window.matchMedia('(max-width: 767px)').matches
    const shouldAnimate =
      hasMountedRef.current &&
      animation.enabled &&
      animation.enableAccordionAnimation &&
      (!isMobile || animation.mobileEnabled) &&
      !prefersReduced

    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      if (isOpen) {
        gsap.set(panel, { height: 'auto', overflow: 'visible', visibility: 'visible' })
        gsap.set(text, { opacity: 1, y: 0 })
      } else {
        gsap.set(panel, { height: 0, overflow: 'hidden', visibility: 'hidden' })
        gsap.set(text, { opacity: 0, y: 8 })
      }
      return
    }

    if (!shouldAnimate) {
      if (isOpen) {
        gsap.set(panel, { height: 'auto', overflow: 'visible', visibility: 'visible' })
        gsap.set(text, { opacity: 1, y: 0 })
      } else {
        gsap.set(panel, { height: 0, overflow: 'hidden', visibility: 'hidden' })
        gsap.set(text, { opacity: 0, y: 0 })
      }
      return
    }

    const dur = animation.accordionDurationSec
    const tl = gsap.timeline()
    tweenRef.current = tl

    if (isOpen) {
      gsap.set(panel, { visibility: 'visible', overflow: 'hidden' })
      const targetHeight = panel.scrollHeight
      tl.fromTo(
        panel,
        { height: panel.offsetHeight },
        {
          height: targetHeight,
          duration: dur,
          ease: 'power3.out',
          onComplete: () => {
            gsap.set(panel, { height: 'auto', overflow: 'visible' })
          },
        },
        0,
      ).fromTo(
        text,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: Math.min(dur, 0.36), ease: 'power2.out' },
        0.08,
      )
    } else {
      gsap.set(panel, { height: panel.offsetHeight, overflow: 'hidden' })
      tl.to(
        text,
        { opacity: 0, y: -4, duration: dur * 0.55, ease: 'power2.in' },
        0,
      ).to(
        panel,
        {
          height: 0,
          duration: dur * 0.85,
          ease: 'power2.inOut',
          onComplete: () => {
            gsap.set(panel, { visibility: 'hidden' })
          },
        },
        0.04,
      )
    }

    return () => {
      tl.kill()
    }
  }, [isOpen, animation.enabled, animation.enableAccordionAnimation, animation.mobileEnabled, animation.accordionDurationSec])

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      onNavigateKey(index, event.key)
    }
  }

  return (
    <div
      className={`faq-item${isOpen ? ' is-open' : ''}`}
      data-faq-row
      data-faq-open={isOpen ? 'true' : 'false'}
    >
      <h3 className="faq-item-heading">
        <button
          id={buttonId}
          type="button"
          className="faq-trigger"
          aria-expanded={isOpen}
          aria-controls={panelId}
          data-faq-trigger-index={index}
          onClick={() => onToggle(item.id)}
          onKeyDown={handleKeyDown}
        >
          <span className="faq-question-main">
            {showNumber && (
              <span className="faq-number" aria-hidden="true">
                {item.number}
              </span>
            )}
            <span className="faq-question-text">{item.question}</span>
          </span>

          <span className="faq-control-circle" aria-hidden="true">
            <span className="faq-plus-icon">
              <span className="faq-bar-h" />
              <span className="faq-bar-v" />
            </span>
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        ref={panelRef}
        role="region"
        aria-labelledby={buttonId}
        className="faq-answer-panel"
        aria-hidden={!isOpen}
      >
        <div ref={textRef} className="faq-answer-inner">
          <p className="faq-answer-text">{item.answer}</p>
        </div>
      </div>
    </div>
  )
}
