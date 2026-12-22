import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { faqConfig, sanitizeFaqConfig } from '../../config/sections/faq.config'
import { resolveSafeColor } from '../../config/sections/trustedBrands.config'
import type { FaqSectionConfig } from '../../types/cms'
import { FaqAccordionItem } from './faq/FaqAccordionItem'
import { FaqHeadingColumn } from './faq/FaqHeadingColumn'
import { initFaqMotion } from './faq/faqMotion'
import './FaqSection.css'

interface FaqSectionProps {
  config?: FaqSectionConfig
}

export function FaqSection({ config = faqConfig }: FaqSectionProps) {
  const safeConfig = sanitizeFaqConfig(config)
  const { content, design, desktop, mobile, animation } = safeConfig
  const sectionRef = useRef<HTMLElement>(null)

  const activeFaqs = useMemo(
    () =>
      content.faqs.filter(
        (item) =>
          item.enabled &&
          item.visible &&
          item.question.trim().length > 0 &&
          item.answer.trim().length > 0,
      ),
    [content.faqs],
  )

  const [openIds, setOpenIds] = useState<string[]>(() => {
    if (
      content.defaultOpenIndex !== null &&
      content.defaultOpenIndex >= 0 &&
      content.defaultOpenIndex < activeFaqs.length
    ) {
      return [activeFaqs[content.defaultOpenIndex].id]
    }
    return []
  })

  // Keep openIds pruned cleanly to currently active FAQ items
  const validOpenIds = useMemo(() => {
    const activeSet = new Set(activeFaqs.map((f) => f.id))
    const filtered = openIds.filter((id) => activeSet.has(id))
    if (!content.allowMultipleOpen && filtered.length > 1) {
      return [filtered[0]]
    }
    return filtered
  }, [openIds, activeFaqs, content.allowMultipleOpen])

  useEffect(() => {
    const root = sectionRef.current
    if (!root || !safeConfig.visible || !design.visible) return
    const cleanup = initFaqMotion(root, animation)
    return cleanup
  }, [safeConfig.visible, design.visible, animation])

  const handleToggle = useCallback(
    (id: string) => {
      setOpenIds((prev) => {
        const isCurrentlyOpen = prev.includes(id)
        if (content.allowMultipleOpen) {
          return isCurrentlyOpen
            ? prev.filter((item) => item !== id)
            : [...prev, id]
        }
        return isCurrentlyOpen ? [] : [id]
      })
    },
    [content.allowMultipleOpen],
  )

  const handleNavigateKey = useCallback(
    (index: number, key: string) => {
      const root = sectionRef.current
      if (!root || activeFaqs.length === 0) return

      let targetIdx = index
      if (key === 'ArrowDown') targetIdx = (index + 1) % activeFaqs.length
      else if (key === 'ArrowUp')
        targetIdx = (index - 1 + activeFaqs.length) % activeFaqs.length
      else if (key === 'Home') targetIdx = 0
      else if (key === 'End') targetIdx = activeFaqs.length - 1

      const targetBtn = root.querySelector<HTMLButtonElement>(
        `[data-faq-trigger-index="${targetIdx}"]`,
      )
      targetBtn?.focus()
    },
    [activeFaqs.length],
  )

  if (!safeConfig.visible || !design.visible) return null

  const sectionVars = {
    '--faq-bg': resolveSafeColor(design.backgroundColor, '#08080C'),
    '--faq-heading-color': resolveSafeColor(design.headingColor, '#FFFFFF'),
    '--faq-highlight-color': resolveSafeColor(design.highlightColor, '#DAFF55'),
    '--faq-desc-color': resolveSafeColor(design.descriptionColor, '#B5B5C2'),
    '--faq-divider': resolveSafeColor(design.dividerColor, '#393940'),
    '--faq-closed-question': resolveSafeColor(design.closedQuestionColor, '#FFFFFF'),
    '--faq-closed-number': resolveSafeColor(design.closedNumberColor, '#8F78FA'),
    '--faq-closed-ctrl-bg': resolveSafeColor(design.closedControlBgColor, '#202028'),
    '--faq-closed-icon': resolveSafeColor(design.closedIconColor, '#FFFFFF'),
    '--faq-open-question': resolveSafeColor(design.openQuestionColor, '#DAFF55'),
    '--faq-open-number': resolveSafeColor(design.openNumberColor, '#DAFF55'),
    '--faq-open-ctrl-bg': resolveSafeColor(design.openControlBgColor, '#DAFF55'),
    '--faq-open-icon': resolveSafeColor(design.openIconColor, '#08080C'),
    '--faq-answer-color': resolveSafeColor(design.answerColor, '#B5B5C2'),
    '--faq-btn-bg': resolveSafeColor(design.buttonBgColor, '#DAFF55'),
    '--faq-btn-text': resolveSafeColor(design.buttonTextColor, '#08080C'),
    '--faq-heading-weight': String(design.headingWeight),
    '--faq-left-width': `${desktop.leftColumnWidthPct}%`,
    '--faq-gap-desktop': `${desktop.columnGapPx}px`,
    '--faq-pad-top-desktop': `${desktop.paddingTop}px`,
    '--faq-pad-bottom-desktop': `${desktop.paddingBottom}px`,
    '--faq-pad-x-desktop': `${desktop.paddingX}px`,
    '--faq-heading-desktop': String(desktop.headingSizePx),
    '--faq-heading-lh-desktop': String(desktop.headingLineHeight),
    '--faq-heading-align-desktop': desktop.headingAlign,
    '--faq-question-desktop': String(desktop.questionSizePx),
    '--faq-answer-desktop': String(desktop.answerSizePx),
    '--faq-number-desktop': String(desktop.numberSizePx),
    '--faq-row-pad-desktop': `${desktop.rowPaddingY}px`,
    '--faq-control-desktop': `${desktop.controlDiameterPx}px`,
    '--faq-artwork-desktop': `${desktop.artworkSizePx}px`,
    '--faq-pad-top-mobile': `${mobile.paddingTop}px`,
    '--faq-pad-bottom-mobile': `${mobile.paddingBottom}px`,
    '--faq-pad-x-mobile': `${mobile.paddingX}px`,
    '--faq-gap-mobile': `${mobile.contentGapPx}px`,
    '--faq-heading-mobile': String(mobile.headingSizePx),
    '--faq-heading-lh-mobile': String(mobile.headingLineHeight),
    '--faq-heading-align-mobile': mobile.headingAlign,
    '--faq-question-mobile': String(mobile.questionSizePx),
    '--faq-answer-mobile': String(mobile.answerSizePx),
    '--faq-number-mobile': String(mobile.numberSizePx),
    '--faq-row-pad-mobile': `${mobile.rowPaddingY}px`,
    '--faq-control-mobile': `${mobile.controlDiameterPx}px`,
    '--faq-artwork-mobile': `${mobile.artworkSizePx}px`,
    '--faq-icon-morph-dur': `${animation.iconMorphDurationSec}s`,
  } as CSSProperties

  return (
    <section
      id="faq"
      ref={sectionRef}
      className={[
        'faq-section',
        desktop.visible ? 'faq-desktop-visible' : 'faq-desktop-hidden',
        mobile.visible ? 'faq-mobile-visible' : 'faq-mobile-hidden',
      ].join(' ')}
      style={sectionVars}
      aria-labelledby="faq-heading"
    >
      <div className="faq-container">
        <div
          className="faq-layout"
          data-mobile-cta={mobile.ctaPlacement}
        >
          <div className={`faq-left-sticky-shell${desktop.stickyLeftColumn ? ' is-sticky' : ''}`}>
            <div className="faq-col-left">
              <FaqHeadingColumn
                content={content}
                showGeometricAccents={design.showGeometricAccents}
                accentVisibility={design.accentVisibility}
                part="top"
              />
            </div>

            <div className="faq-col-cta">
              <FaqHeadingColumn
                content={content}
                showGeometricAccents={design.showGeometricAccents}
                accentVisibility={design.accentVisibility}
                part="cta"
              />
            </div>
          </div>

          <div className="faq-col-right">
            {activeFaqs.length === 0 ? (
              <div className="faq-empty-box" role="status">
                <h3 className="faq-empty-title">{content.emptyFallbackHeadline}</h3>
                <p className="faq-empty-body">{content.emptyFallbackBody}</p>
              </div>
            ) : (
              <div className="faq-accordion-list">
                {activeFaqs.map((item, idx) => (
                  <FaqAccordionItem
                    key={item.id}
                    item={item}
                    index={idx}
                    isOpen={validOpenIds.includes(item.id)}
                    showNumber={content.showQuestionNumbers}
                    animation={animation}
                    onToggle={handleToggle}
                    onNavigateKey={handleNavigateKey}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
