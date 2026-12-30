import { defaultFaqItems } from '../../data/faq'
import { sanitizeSafeUrl } from './trustedBrands.config'
import {
  CMS_CONSTRAINTS,
  type FaqItemConfig,
  type FaqSectionConfig,
} from '../../types/cms'

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

function sanitizeFaqCtaHref(href: string | null | undefined, fallback: string): string {
  if (!href) return fallback
  const trimmed = href.trim()
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return trimmed
  return sanitizeSafeUrl(trimmed) ?? fallback
}

export const faqConfig: FaqSectionConfig = {
  id: 'faq',
  type: 'faq',
  visible: false,
  displayOrder: 10,
  content: {
    showHeading: true,
    showDescription: false,
    showQuestionNumbers: true,
    showCtaBlock: true,
    headingLine1: 'Got questions?',
    headingHighlight: 'Quick answers.',
    description: 'Quick notes on how we work, pricing and timelines.',
    ctaStatement: 'Still wondering about something?',
    ctaLabel: "Let's talk",
    ctaHref: '#contact',
    ctaKind: 'anchor',
    allowMultipleOpen: false,
    defaultOpenIndex: null,
    emptyFallbackHeadline: 'Questions about working together',
    emptyFallbackBody:
      'Send us a message below about branding, shoots, video edits, design or social media.',
    sourceMode: 'inline',
    selectedFaqIds: [],
    faqs: defaultFaqItems,
  },
  design: {
    visible: true,
    backgroundColor: { kind: 'token', token: 'ink' },
    gradientPreset: 'none',
    headingColor: { kind: 'token', token: 'white' },
    bodyColor: { kind: 'token', token: 'muted' },
    accentColor: { kind: 'token', token: 'coral' },
    buttonBgColor: { kind: 'token', token: 'lime' },
    buttonTextColor: { kind: 'token', token: 'ink' },
    borderColor: { kind: 'hex', value: '#393940' },
    headingWeight: 700,
    bodyWeight: 500,
    textAlign: 'left',
    maxWidth: 'studio',
    cardSpacingPx: 24,
    borderRadiusPx: 16,
    imageAspectRatio: '1/1',
    columnCount: 2,
    highlightColor: { kind: 'token', token: 'coral' },
    descriptionColor: { kind: 'token', token: 'muted' },
    dividerColor: { kind: 'hex', value: '#393940' },
    closedQuestionColor: { kind: 'token', token: 'white' },
    closedNumberColor: { kind: 'token', token: 'coral' },
    closedControlBgColor: { kind: 'hex', value: '#202028' },
    closedIconColor: { kind: 'token', token: 'white' },
    openQuestionColor: { kind: 'token', token: 'lime' },
    openNumberColor: { kind: 'token', token: 'lime' },
    openControlBgColor: { kind: 'token', token: 'coral' },
    openIconColor: { kind: 'token', token: 'ink' },
    answerColor: { kind: 'token', token: 'muted' },
    showGeometricAccents: true,
    accentVisibility: {
      triangle: true,
      circle: true,
      semicircle: true,
      square: true,
    },
  },
  desktop: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 15,
    paddingX: 0,
    paddingTop: 40,
    paddingBottom: 42,
    columns: 2,
    imagePosition: 'left',
    imageAspectRatio: '1/1',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 20,
    animationIntensity: 'standard',
    stickyLeftColumn: true,
    leftColumnWidthPct: 36,
    columnGapPx: 44,
    headingSizePx: 48,
    headingLineHeight: 1.0,
    headingAlign: 'left',
    questionSizePx: 18,
    answerSizePx: 15,
    numberSizePx: 12,
    rowPaddingY: 12,
    controlDiameterPx: 38,
    artworkSizePx: 36,
  },
  mobile: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 14,
    paddingX: 18,
    paddingTop: 28,
    paddingBottom: 30,
    columns: 1,
    imagePosition: 'top',
    imageAspectRatio: '1/1',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 14,
    animationIntensity: 'subtle',
    headingSizePx: 30,
    headingLineHeight: 1.04,
    headingAlign: 'left',
    questionSizePx: 16,
    answerSizePx: 14,
    numberSizePx: 11,
    rowPaddingY: 10,
    controlDiameterPx: 36,
    contentGapPx: 18,
    artworkSizePx: 26,
    ctaPlacement: 'bottom',
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    entrancePreset: 'mask-reveal',
    durationSec: 0.7,
    delaySec: 0,
    staggerSec: 0.05,
    parallaxIntensity: 0,
    scrollIntensity: 1,
    marqueeSpeedSec: 24,
    marqueeDirection: 'left',
    carouselAutoplay: false,
    carouselIntervalMs: 5000,
    hoverEffect: 'lift',
    enableEntrance: true,
    enableAccordionAnimation: true,
    accordionDurationSec: 0.42,
    iconMorphDurationSec: 0.3,
    enableGeometricAnimation: true,
  },
}

export function sanitizeFaqConfig(raw: FaqSectionConfig): FaqSectionConfig {
  const c = CMS_CONSTRAINTS.faq
  const faqs = [...raw.content.faqs]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((item, idx) => ({
      ...item,
      number: String(idx + 1).padStart(2, '0'),
      question: item.question.trim(),
      answer: item.answer.trim(),
      displayOrder: idx,
    }))
    .filter((item) => item.question.length > 0 && item.answer.length > 0)

  const enabledCount = faqs.filter((f) => f.enabled && f.visible).length
  const safeDefaultOpen =
    raw.content.defaultOpenIndex !== null &&
    raw.content.defaultOpenIndex >= 0 &&
    raw.content.defaultOpenIndex < enabledCount
      ? raw.content.defaultOpenIndex
      : null

  return {
    ...raw,
    content: {
      ...raw.content,
      headingLine1: raw.content.headingLine1.trim() || 'Got questions?',
      headingHighlight: raw.content.headingHighlight.trim(),
      description: raw.content.description.trim(),
      ctaStatement: raw.content.ctaStatement.trim(),
      ctaLabel: raw.content.ctaLabel.trim() || "Let's talk",
      ctaHref: sanitizeFaqCtaHref(raw.content.ctaHref, '#project-brief'),
      defaultOpenIndex: safeDefaultOpen,
      faqs,
    },
    desktop: {
      ...raw.desktop,
      leftColumnWidthPct: clamp(
        raw.desktop.leftColumnWidthPct,
        c.desktop.leftColumnWidthPct.min,
        c.desktop.leftColumnWidthPct.max,
      ),
      columnGapPx: clamp(
        raw.desktop.columnGapPx,
        c.desktop.columnGapPx.min,
        c.desktop.columnGapPx.max,
      ),
      headingSizePx: clamp(
        raw.desktop.headingSizePx,
        c.desktop.headingSizePx.min,
        c.desktop.headingSizePx.max,
      ),
      headingLineHeight: clamp(
        raw.desktop.headingLineHeight,
        c.desktop.headingLineHeight.min,
        c.desktop.headingLineHeight.max,
      ),
      questionSizePx: clamp(
        raw.desktop.questionSizePx,
        c.desktop.questionSizePx.min,
        c.desktop.questionSizePx.max,
      ),
      answerSizePx: clamp(
        raw.desktop.answerSizePx,
        c.desktop.answerSizePx.min,
        c.desktop.answerSizePx.max,
      ),
      numberSizePx: clamp(
        raw.desktop.numberSizePx,
        c.desktop.numberSizePx.min,
        c.desktop.numberSizePx.max,
      ),
      rowPaddingY: clamp(
        raw.desktop.rowPaddingY,
        c.desktop.rowPaddingY.min,
        c.desktop.rowPaddingY.max,
      ),
      controlDiameterPx: clamp(
        raw.desktop.controlDiameterPx,
        c.desktop.controlDiameterPx.min,
        c.desktop.controlDiameterPx.max,
      ),
      paddingTop: clamp(raw.desktop.paddingTop, c.desktop.paddingY.min, c.desktop.paddingY.max),
      paddingBottom: clamp(
        raw.desktop.paddingBottom,
        c.desktop.paddingY.min,
        c.desktop.paddingY.max,
      ),
      paddingX: clamp(raw.desktop.paddingX, c.desktop.paddingX.min, c.desktop.paddingX.max),
      artworkSizePx: clamp(
        raw.desktop.artworkSizePx,
        c.desktop.artworkSizePx.min,
        c.desktop.artworkSizePx.max,
      ),
    },
    mobile: {
      ...raw.mobile,
      headingSizePx: clamp(
        raw.mobile.headingSizePx,
        c.mobile.headingSizePx.min,
        c.mobile.headingSizePx.max,
      ),
      headingLineHeight: clamp(
        raw.mobile.headingLineHeight,
        c.mobile.headingLineHeight.min,
        c.mobile.headingLineHeight.max,
      ),
      questionSizePx: clamp(
        raw.mobile.questionSizePx,
        c.mobile.questionSizePx.min,
        c.mobile.questionSizePx.max,
      ),
      answerSizePx: clamp(
        raw.mobile.answerSizePx,
        c.mobile.answerSizePx.min,
        c.mobile.answerSizePx.max,
      ),
      numberSizePx: clamp(
        raw.mobile.numberSizePx,
        c.mobile.numberSizePx.min,
        c.mobile.numberSizePx.max,
      ),
      rowPaddingY: clamp(
        raw.mobile.rowPaddingY,
        c.mobile.rowPaddingY.min,
        c.mobile.rowPaddingY.max,
      ),
      controlDiameterPx: clamp(
        raw.mobile.controlDiameterPx,
        c.mobile.controlDiameterPx.min,
        c.mobile.controlDiameterPx.max,
      ),
      paddingTop: clamp(raw.mobile.paddingTop, c.mobile.paddingY.min, c.mobile.paddingY.max),
      paddingBottom: clamp(
        raw.mobile.paddingBottom,
        c.mobile.paddingY.min,
        c.mobile.paddingY.max,
      ),
      paddingX: clamp(raw.mobile.paddingX, c.mobile.paddingX.min, c.mobile.paddingX.max),
      artworkSizePx: clamp(
        raw.mobile.artworkSizePx,
        c.mobile.artworkSizePx.min,
        c.mobile.artworkSizePx.max,
      ),
    },
    animation: {
      ...raw.animation,
      accordionDurationSec: clamp(
        raw.animation.accordionDurationSec,
        c.animation.accordionDurationSec.min,
        c.animation.accordionDurationSec.max,
      ),
      iconMorphDurationSec: clamp(
        raw.animation.iconMorphDurationSec,
        c.animation.iconMorphDurationSec.min,
        c.animation.iconMorphDurationSec.max,
      ),
    },
  }
}

export function addFaqItem(
  config: FaqSectionConfig,
  item: Omit<FaqItemConfig, 'id' | 'number' | 'displayOrder'> & { id?: string },
): FaqSectionConfig {
  const nextOrder = config.content.faqs.length
  const newItem: FaqItemConfig = {
    ...item,
    id: item.id ?? `faq-${Date.now()}`,
    number: String(nextOrder + 1).padStart(2, '0'),
    displayOrder: nextOrder,
  }
  return sanitizeFaqConfig({
    ...config,
    content: {
      ...config.content,
      faqs: [...config.content.faqs, newItem],
    },
  })
}

export function updateFaqItem(
  config: FaqSectionConfig,
  faqId: string,
  patch: Partial<FaqItemConfig>,
): FaqSectionConfig {
  return sanitizeFaqConfig({
    ...config,
    content: {
      ...config.content,
      faqs: config.content.faqs.map((item) =>
        item.id === faqId ? { ...item, ...patch } : item,
      ),
    },
  })
}

export function deleteFaqItem(
  config: FaqSectionConfig,
  faqId: string,
): FaqSectionConfig {
  return sanitizeFaqConfig({
    ...config,
    content: {
      ...config.content,
      faqs: config.content.faqs
        .filter((item) => item.id !== faqId)
        .map((item, idx) => ({ ...item, displayOrder: idx })),
    },
  })
}

export function duplicateFaqItem(
  config: FaqSectionConfig,
  faqId: string,
): FaqSectionConfig {
  const idx = config.content.faqs.findIndex((item) => item.id === faqId)
  if (idx < 0) return config
  const src = config.content.faqs[idx]
  const clone: FaqItemConfig = {
    ...src,
    id: `${src.id}-copy-${Date.now()}`,
    displayOrder: idx + 1,
  }
  const next = [...config.content.faqs]
  next.splice(idx + 1, 0, clone)
  return sanitizeFaqConfig({
    ...config,
    content: {
      ...config.content,
      faqs: next.map((item, i) => ({ ...item, displayOrder: i })),
    },
  })
}

export function reorderFaqItems(
  config: FaqSectionConfig,
  orderedIds: string[],
): FaqSectionConfig {
  const map = new Map(config.content.faqs.map((f) => [f.id, f]))
  const reordered: FaqItemConfig[] = []
  for (const id of orderedIds) {
    const match = map.get(id)
    if (match) reordered.push(match)
  }
  for (const item of config.content.faqs) {
    if (!orderedIds.includes(item.id)) reordered.push(item)
  }
  return sanitizeFaqConfig({
    ...config,
    content: {
      ...config.content,
      faqs: reordered.map((item, i) => ({ ...item, displayOrder: i })),
    },
  })
}

export function toggleFaqVisibility(
  config: FaqSectionConfig,
  faqId: string,
  visible?: boolean,
): FaqSectionConfig {
  const target = config.content.faqs.find((f) => f.id === faqId)
  return updateFaqItem(config, faqId, {
    visible: visible ?? !target?.visible,
  })
}
