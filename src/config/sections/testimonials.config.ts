import { defaultTestimonials } from '../../data/testimonials'
import { resolveConcreteHex } from './aboutUs.config'
import { resolveSafeColor, sanitizeSafeUrl } from './trustedBrands.config'
import {
  CMS_CONSTRAINTS,
  type PortfolioServiceSlug,
  type ShowreelVideoProvider,
  type TestimonialItemConfig,
  type TestimonialsSectionConfig,
} from '../../types/cms'

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

const SERVICE_LABEL_MAP: Record<PortfolioServiceSlug, string> = {
  branding: 'Branding',
  'content-production': 'Content Production',
  'video-editing': 'Video Editing',
  'graphic-designing': 'Graphic Designing',
  'social-media-management': 'Social Media Management',
}

export function formatTestimonialServiceLabel(category: string): string {
  const key = category.trim().toLowerCase() as PortfolioServiceSlug
  return SERVICE_LABEL_MAP[key] || category.trim() || 'Creative Studio'
}

export interface ResolvedTestimonialVideo {
  kind: 'video' | 'iframe'
  src: string
}

function toEmbedUrl(url: string, provider: ShowreelVideoProvider): string | null {
  try {
    const parsed = new URL(url)
    if (provider === 'youtube') {
      const vid =
        parsed.hostname === 'youtu.be'
          ? parsed.pathname.slice(1)
          : parsed.searchParams.get('v')
      return vid
        ? `https://www.youtube.com/embed/${encodeURIComponent(vid)}?autoplay=1&rel=0`
        : null
    }
    if (provider === 'vimeo') {
      const id = parsed.pathname.split('/').filter(Boolean).pop()
      return id
        ? `https://player.vimeo.com/video/${encodeURIComponent(id)}?autoplay=1`
        : null
    }
    return null
  } catch {
    return null
  }
}

export function resolveTestimonialVideo(
  item: TestimonialItemConfig,
): ResolvedTestimonialVideo | null {
  if (item.videoProvider === 'none' || !item.videoUrl) return null
  const safeUrl = sanitizeSafeUrl(item.videoUrl)
  if (!safeUrl) return null

  if (item.videoProvider === 'youtube' || item.videoProvider === 'vimeo') {
    const embed = toEmbedUrl(safeUrl, item.videoProvider)
    return embed ? { kind: 'iframe', src: embed } : null
  }

  return { kind: 'video', src: safeUrl }
}

export function filterRenderableTestimonials(
  items: TestimonialItemConfig[],
  options: {
    isDev: boolean
    showPlaceholdersInDev: boolean
    forceApprovedOnly?: boolean
  },
): TestimonialItemConfig[] {
  const active = items
    .filter((item) => item.enabled && item.visible && item.quote.trim().length > 0)
    .sort((a, b) => a.displayOrder - b.displayOrder)

  const approvedOnly = active.filter((item) => item.approved && !item.isPlaceholder)
  if (!options.isDev || options.forceApprovedOnly) {
    return approvedOnly
  }

  if (approvedOnly.length > 0) {
    return approvedOnly
  }

  return options.showPlaceholdersInDev ? active : []
}

export const testimonialsConfig: TestimonialsSectionConfig = {
  id: 'testimonials',
  type: 'testimonials',
  visible: true,
  displayOrder: 9,
  content: {
    showHeading: true,
    showDescription: true,
    headingLine1: 'Good work.',
    headingHighlight: 'Good people.',
    description: 'What it feels like to work with us.',
    showServiceCategory: true,
    showCompanyLogo: true,
    showVerifiedRating: true,
    showVideoTrigger: true,
    emptyFallbackHeadline: 'Client stories coming soon.',
    emptyFallbackBody:
      "We'll share verified quotes from the brands we work with right here soon.",
    sourceMode: 'inline',
    selectedTestimonialIds: [],
    testimonials: defaultTestimonials,
  },
  design: {
    visible: true,
    backgroundColor: { kind: 'token', token: 'ink' },
    gradientPreset: 'none',
    headingColor: { kind: 'token', token: 'white' },
    bodyColor: { kind: 'token', token: 'white' },
    accentColor: { kind: 'token', token: 'lime' },
    buttonBgColor: { kind: 'token', token: 'lime' },
    buttonTextColor: { kind: 'token', token: 'ink' },
    borderColor: { kind: 'hex', value: '#FFFFFF1A' },
    headingWeight: 700,
    bodyWeight: 500,
    textAlign: 'left',
    maxWidth: 'studio',
    cardSpacingPx: 28,
    borderRadiusPx: 16,
    imageAspectRatio: '4/5',
    columnCount: 3,
    highlightColor: { kind: 'token', token: 'lime' },
    quoteColor: { kind: 'token', token: 'white' },
    quoteMarkColor: { kind: 'token', token: 'violet' },
    clientNameColor: { kind: 'token', token: 'white' },
    designationColor: { kind: 'token', token: 'muted' },
    prevButtonBgColor: { kind: 'hex', value: '#08080C00' },
    prevButtonBorderColor: { kind: 'hex', value: '#FFFFFF33' },
    prevButtonIconColor: { kind: 'token', token: 'white' },
    nextButtonBgColor: { kind: 'token', token: 'lime' },
    nextButtonIconColor: { kind: 'token', token: 'ink' },
    progressTrackColor: { kind: 'hex', value: '#FFFFFF1F' },
    progressFillColor: { kind: 'token', token: 'lime' },
    portraitFrameBgColor: { kind: 'token', token: 'panel' },
    showPaginationDots: true,
    showGeometricAccents: true,
    accentVisibility: {
      triangle: true,
      circle: true,
      semicircle: true,
      square: true,
    },
    emptyBehavior: 'hide',
    showPlaceholdersInDev: false,
  },
  desktop: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 16,
    paddingX: 0,
    paddingTop: 40,
    paddingBottom: 44,
    columns: 3,
    imagePosition: 'left',
    imageAspectRatio: '4/5',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 24,
    animationIntensity: 'standard',
    headingSizePx: 48,
    headingAlign: 'left',
    quoteSizePx: 22,
    quoteLineHeight: 1.38,
    clientNameSizePx: 18,
    designationSizePx: 14,
    activePortraitWidthPct: 28,
    activePortraitAspectRatio: '3/4',
    nextPortraitWidthPct: 16,
    portraitBorderRadiusPx: 14,
    contentGapPx: 24,
    navButtonSizePx: 46,
    navAlign: 'left',
    artworkSizePx: 38,
    showNextPortrait: true,
  },
  mobile: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 14,
    paddingX: 18,
    paddingTop: 28,
    paddingBottom: 32,
    columns: 1,
    imagePosition: 'top',
    imageAspectRatio: '4/5',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 14,
    animationIntensity: 'subtle',
    headingSizePx: 30,
    headingAlign: 'left',
    quoteSizePx: 19,
    quoteLineHeight: 1.42,
    clientNameSizePx: 16,
    designationSizePx: 13,
    portraitWidthPct: 72,
    portraitAspectRatio: '4/5',
    portraitBorderRadiusPx: 12,
    contentSpacingPx: 16,
    showNextPortrait: true,
    showNavigation: true,
    navButtonSizePx: 42,
    artworkSizePx: 26,
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    entrancePreset: 'mask-reveal',
    durationSec: 0.75,
    delaySec: 0,
    staggerSec: 0.06,
    parallaxIntensity: 8,
    scrollIntensity: 1,
    marqueeSpeedSec: 24,
    marqueeDirection: 'left',
    carouselAutoplay: false,
    carouselIntervalMs: 6500,
    hoverEffect: 'scale',
    enableEntrance: true,
    enablePortraitTransition: true,
    portraitTransitionDurationSec: 0.75,
    quoteTransitionDurationSec: 0.55,
    textStaggerSec: 0.05,
    imageZoomIntensity: 1.06,
    imageParallaxIntensity: 18,
    grayscaleInactive: true,
    enableLooping: true,
    enableAutoplay: false,
    autoplayIntervalMs: 6500,
    enableDrag: true,
    enableMobileSwipe: true,
    enableGeometricAnimation: true,
  },
}

export function sanitizeTestimonialsConfig(
  raw: TestimonialsSectionConfig,
): TestimonialsSectionConfig {
  const c = CMS_CONSTRAINTS.testimonials

  const testimonials = [...raw.content.testimonials]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((item, index) => ({
      ...item,
      clientName: item.clientName.trim() || 'Client Partner',
      designation: item.designation.trim(),
      companyName: item.companyName.trim(),
      quote: item.quote.trim(),
      portraitAlt:
        item.portraitAlt.trim() ||
        `${item.clientName.trim() || 'Client'} portrait`,
      portraitObjectPosition: item.portraitObjectPosition.trim() || '50% 25%',
      verifiedRating:
        typeof item.verifiedRating === 'number' && Number.isFinite(item.verifiedRating)
          ? clamp(Math.round(item.verifiedRating), 1, 5)
          : null,
      accentTint:
        resolveSafeColor(item.accentTint, '')
          ? item.accentTint
          : ({ kind: 'token', token: 'violet' } as const),
      displayOrder: index,
    }))

  const activePct = clamp(
    raw.desktop.activePortraitWidthPct,
    c.desktop.activePortraitWidthPct.min,
    c.desktop.activePortraitWidthPct.max,
  )
  const nextPct = clamp(
    raw.desktop.nextPortraitWidthPct,
    c.desktop.nextPortraitWidthPct.min,
    c.desktop.nextPortraitWidthPct.max,
  )

  return {
    ...raw,
    content: {
      ...raw.content,
      headingLine1: raw.content.headingLine1.trim() || 'Good work.',
      headingHighlight: raw.content.headingHighlight.trim(),
      description: raw.content.description.trim(),
      emptyFallbackHeadline:
        raw.content.emptyFallbackHeadline.trim() || 'Trusted client stories arriving soon.',
      emptyFallbackBody: raw.content.emptyFallbackBody.trim(),
      testimonials,
    },
    desktop: {
      ...raw.desktop,
      headingSizePx: clamp(
        raw.desktop.headingSizePx,
        c.desktop.headingSizePx.min,
        c.desktop.headingSizePx.max,
      ),
      quoteSizePx: clamp(
        raw.desktop.quoteSizePx,
        c.desktop.quoteSizePx.min,
        c.desktop.quoteSizePx.max,
      ),
      quoteLineHeight: clamp(
        raw.desktop.quoteLineHeight,
        c.desktop.quoteLineHeight.min,
        c.desktop.quoteLineHeight.max,
      ),
      clientNameSizePx: clamp(
        raw.desktop.clientNameSizePx,
        c.desktop.clientNameSizePx.min,
        c.desktop.clientNameSizePx.max,
      ),
      designationSizePx: clamp(
        raw.desktop.designationSizePx,
        c.desktop.designationSizePx.min,
        c.desktop.designationSizePx.max,
      ),
      activePortraitWidthPct: activePct,
      nextPortraitWidthPct: nextPct,
      portraitBorderRadiusPx: clamp(
        raw.desktop.portraitBorderRadiusPx,
        c.desktop.borderRadiusPx.min,
        c.desktop.borderRadiusPx.max,
      ),
      contentGapPx: clamp(
        raw.desktop.contentGapPx,
        c.desktop.contentGapPx.min,
        c.desktop.contentGapPx.max,
      ),
      navButtonSizePx: clamp(
        raw.desktop.navButtonSizePx,
        c.desktop.navButtonSizePx.min,
        c.desktop.navButtonSizePx.max,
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
      quoteSizePx: clamp(
        raw.mobile.quoteSizePx,
        c.mobile.quoteSizePx.min,
        c.mobile.quoteSizePx.max,
      ),
      quoteLineHeight: clamp(
        raw.mobile.quoteLineHeight,
        c.mobile.quoteLineHeight.min,
        c.mobile.quoteLineHeight.max,
      ),
      clientNameSizePx: clamp(
        raw.mobile.clientNameSizePx,
        c.mobile.clientNameSizePx.min,
        c.mobile.clientNameSizePx.max,
      ),
      designationSizePx: clamp(
        raw.mobile.designationSizePx,
        c.mobile.designationSizePx.min,
        c.mobile.designationSizePx.max,
      ),
      portraitWidthPct: clamp(
        raw.mobile.portraitWidthPct,
        c.mobile.portraitWidthPct.min,
        c.mobile.portraitWidthPct.max,
      ),
      portraitBorderRadiusPx: clamp(
        raw.mobile.portraitBorderRadiusPx,
        c.mobile.borderRadiusPx.min,
        c.mobile.borderRadiusPx.max,
      ),
      contentSpacingPx: clamp(
        raw.mobile.contentSpacingPx,
        c.mobile.contentSpacingPx.min,
        c.mobile.contentSpacingPx.max,
      ),
      navButtonSizePx: clamp(
        raw.mobile.navButtonSizePx,
        c.mobile.navButtonSizePx.min,
        c.mobile.navButtonSizePx.max,
      ),
      paddingTop: clamp(raw.mobile.paddingTop, c.mobile.paddingY.min, c.mobile.paddingY.max),
      paddingBottom: clamp(raw.mobile.paddingBottom, c.mobile.paddingY.min, c.mobile.paddingY.max),
      paddingX: clamp(raw.mobile.paddingX, c.mobile.paddingX.min, c.mobile.paddingX.max),
      artworkSizePx: clamp(
        raw.mobile.artworkSizePx,
        c.mobile.artworkSizePx.min,
        c.mobile.artworkSizePx.max,
      ),
    },
    animation: {
      ...raw.animation,
      portraitTransitionDurationSec: clamp(
        raw.animation.portraitTransitionDurationSec,
        c.animation.portraitTransitionDurationSec.min,
        c.animation.portraitTransitionDurationSec.max,
      ),
      quoteTransitionDurationSec: clamp(
        raw.animation.quoteTransitionDurationSec,
        c.animation.quoteTransitionDurationSec.min,
        c.animation.quoteTransitionDurationSec.max,
      ),
      textStaggerSec: clamp(
        raw.animation.textStaggerSec,
        c.animation.textStaggerSec.min,
        c.animation.textStaggerSec.max,
      ),
      imageZoomIntensity: clamp(
        raw.animation.imageZoomIntensity,
        c.animation.imageZoomIntensity.min,
        c.animation.imageZoomIntensity.max,
      ),
      imageParallaxIntensity: clamp(
        raw.animation.imageParallaxIntensity,
        c.animation.imageParallaxIntensity.min,
        c.animation.imageParallaxIntensity.max,
      ),
      autoplayIntervalMs: clamp(
        raw.animation.autoplayIntervalMs,
        c.animation.autoplayIntervalMs.min,
        c.animation.autoplayIntervalMs.max,
      ),
    },
  }
}

export function resolveTestimonialAccentHex(
  item: TestimonialItemConfig,
): string {
  return resolveConcreteHex(item.accentTint, '#8F78FA')
}

export function addTestimonial(
  config: TestimonialsSectionConfig,
  item: Omit<TestimonialItemConfig, 'id' | 'displayOrder'> & { id?: string },
): TestimonialsSectionConfig {
  const newItem: TestimonialItemConfig = {
    ...item,
    id: item.id ?? `testimonial-${Date.now()}`,
    displayOrder: config.content.testimonials.length,
  }
  return sanitizeTestimonialsConfig({
    ...config,
    content: {
      ...config.content,
      testimonials: [...config.content.testimonials, newItem],
    },
  })
}

export function updateTestimonial(
  config: TestimonialsSectionConfig,
  testimonialId: string,
  patch: Partial<TestimonialItemConfig>,
): TestimonialsSectionConfig {
  return sanitizeTestimonialsConfig({
    ...config,
    content: {
      ...config.content,
      testimonials: config.content.testimonials.map((t) =>
        t.id === testimonialId ? { ...t, ...patch } : t,
      ),
    },
  })
}

export function deleteTestimonial(
  config: TestimonialsSectionConfig,
  testimonialId: string,
): TestimonialsSectionConfig {
  return sanitizeTestimonialsConfig({
    ...config,
    content: {
      ...config.content,
      testimonials: config.content.testimonials
        .filter((t) => t.id !== testimonialId)
        .map((t, displayOrder) => ({ ...t, displayOrder })),
    },
  })
}

export function duplicateTestimonial(
  config: TestimonialsSectionConfig,
  testimonialId: string,
): TestimonialsSectionConfig {
  const idx = config.content.testimonials.findIndex((t) => t.id === testimonialId)
  if (idx < 0) return config
  const src = config.content.testimonials[idx]
  const clone: TestimonialItemConfig = {
    ...src,
    id: `${src.id}-copy-${Date.now()}`,
    displayOrder: idx + 1,
  }
  const next = [...config.content.testimonials]
  next.splice(idx + 1, 0, clone)
  return sanitizeTestimonialsConfig({
    ...config,
    content: {
      ...config.content,
      testimonials: next.map((t, displayOrder) => ({ ...t, displayOrder })),
    },
  })
}

export function reorderTestimonials(
  config: TestimonialsSectionConfig,
  orderedIds: string[],
): TestimonialsSectionConfig {
  const map = new Map(config.content.testimonials.map((t) => [t.id, t]))
  const reordered: TestimonialItemConfig[] = []
  for (const id of orderedIds) {
    const match = map.get(id)
    if (match) reordered.push(match)
  }
  for (const item of config.content.testimonials) {
    if (!orderedIds.includes(item.id)) reordered.push(item)
  }
  return sanitizeTestimonialsConfig({
    ...config,
    content: {
      ...config.content,
      testimonials: reordered.map((t, displayOrder) => ({ ...t, displayOrder })),
    },
  })
}

export function toggleTestimonialVisibility(
  config: TestimonialsSectionConfig,
  testimonialId: string,
  visible?: boolean,
): TestimonialsSectionConfig {
  const target = config.content.testimonials.find((t) => t.id === testimonialId)
  return updateTestimonial(config, testimonialId, {
    visible: visible ?? !target?.visible,
  })
}

export function toggleTestimonialApproval(
  config: TestimonialsSectionConfig,
  testimonialId: string,
  approved?: boolean,
): TestimonialsSectionConfig {
  const target = config.content.testimonials.find((t) => t.id === testimonialId)
  const nextApproved = approved ?? !target?.approved
  return updateTestimonial(config, testimonialId, {
    approved: nextApproved,
    isPlaceholder: nextApproved ? false : target?.isPlaceholder,
  })
}
