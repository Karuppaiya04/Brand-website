import {
  defaultAboutContentBlocks,
  defaultAboutDisciplines,
  defaultAboutGeometricAccents,
  defaultAboutHeadingLines,
  defaultAboutPrimaryImage,
  defaultAboutSecondaryImage,
} from '../../data/aboutUs'
import { resolveSafeColor, sanitizeSafeUrl } from './trustedBrands.config'
import {
  CMS_CONSTRAINTS,
  type AboutContentBlock,
  type AboutDisciplineItem,
  type AboutGeometricAccentItem,
  type AboutHeadingLine,
  type AboutMobileBlockKey,
  type AboutUsSectionConfig,
} from '../../types/cms'

const TOKEN_HEX_MAP: Record<string, string> = {
  deep: '#0801A6',
  electric: '#0232F8',
  violet: '#8F78FA',
  lavender: '#F0E3F5',
  coral: '#F67040',
  royal: '#0028BD',
  lime: '#DAFF55',
  ink: '#08080C',
  panel: '#101018',
  white: '#FFFFFF',
  muted: '#B5B5C2',
}

export function resolveConcreteHex(
  color: AboutUsSectionConfig['design']['accentColor'],
  fallbackHex: string,
): string {
  if (color.kind === 'token') return TOKEN_HEX_MAP[color.token] ?? fallbackHex
  return /^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(color.value)
    ? color.value
    : fallbackHex
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

const VALID_MOBILE_ORDER: ReadonlyArray<AboutMobileBlockKey> = [
  'heading',
  'statement',
  'images',
  'description',
  'disciplines',
  'cta',
]

export const aboutUsConfig: AboutUsSectionConfig = {
  id: 'about',
  type: 'about_us',
  visible: true,
  displayOrder: 8,
  content: {
    showHeading: true,
    headingLines: defaultAboutHeadingLines,
    showPrimaryStatement: true,
    primaryStatement: 'One small team, from idea to launch.',
    contentBlocks: defaultAboutContentBlocks,
    showDisciplinesBlock: false,
    disciplinesCountOverride: null,
    supportingStatement: 'Five services. One studio team.',
    showDisciplinesList: true,
    disciplines: defaultAboutDisciplines,
    primaryImage: defaultAboutPrimaryImage,
    secondaryImage: defaultAboutSecondaryImage,
    primaryCta: {
      enabled: true,
      label: 'Our process',
      href: '#process',
      kind: 'anchor',
      openInNewTab: false,
    },
    secondaryCta: {
      enabled: true,
      label: "Let's talk",
      href: '#contact',
      kind: 'anchor',
      openInNewTab: false,
    },
    geometricAccents: defaultAboutGeometricAccents,
  },
  design: {
    visible: true,
    backgroundColor: { kind: 'token', token: 'ink' },
    gradientPreset: 'none',
    headingColor: { kind: 'token', token: 'white' },
    bodyColor: { kind: 'token', token: 'white' },
    accentColor: { kind: 'token', token: 'coral' },
    buttonBgColor: { kind: 'token', token: 'coral' },
    buttonTextColor: { kind: 'token', token: 'ink' },
    borderColor: { kind: 'hex', value: '#FFFFFF1A' },
    headingWeight: 700,
    bodyWeight: 500,
    textAlign: 'left',
    maxWidth: 'studio',
    cardSpacingPx: 24,
    borderRadiusPx: 16,
    imageAspectRatio: '4/3',
    columnCount: 12,
    highlightColor: { kind: 'token', token: 'coral' },
    mutedTextColor: { kind: 'token', token: 'muted' },
    secondaryBgColor: { kind: 'token', token: 'panel' },
    imageFrameBgColor: { kind: 'token', token: 'panel' },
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
    bodySizePx: 16,
    paddingX: 0,
    paddingTop: 40,
    paddingBottom: 44,
    columns: 12,
    imagePosition: 'left',
    imageAspectRatio: '16/9',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 20,
    animationIntensity: 'standard',
    headingSizePx: 48,
    headingLineHeight: 1.0,
    headingAlign: 'left',
    statementSizePx: 24,
    descriptionSizePx: 15,
    disciplinesNumberSizePx: 76,
    contentGapPx: 32,
    imageLayout: 'media-left',
    showSecondaryImage: false,
    secondaryImageAspectRatio: '4/5',
    artworkSizePx: 40,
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
    imageAspectRatio: '16/9',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 14,
    animationIntensity: 'subtle',
    headingSizePx: 30,
    headingLineHeight: 1.04,
    headingAlign: 'left',
    statementSizePx: 20,
    descriptionSizePx: 14,
    disciplinesNumberSizePx: 52,
    contentGapPx: 14,
    showSecondaryImage: false,
    secondaryImageAspectRatio: '4/5',
    artworkSizePx: 28,
    blockOrder: ['heading', 'statement', 'images', 'description', 'disciplines', 'cta'],
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    entrancePreset: 'mask-reveal',
    durationSec: 0.9,
    delaySec: 0,
    staggerSec: 0.1,
    parallaxIntensity: 10,
    scrollIntensity: 1,
    marqueeSpeedSec: 24,
    marqueeDirection: 'left',
    carouselAutoplay: false,
    carouselIntervalMs: 5000,
    hoverEffect: 'magnetic',
    enableHeadingReveal: true,
    headingEntranceDurationSec: 0.85,
    enableScrollTextHighlight: true,
    textRevealScrub: 0.55,
    enableImageMaskReveal: true,
    imageMaskDurationMs: 950,
    imageMaskStaggerMs: 180,
    enableParallax: true,
    primaryParallaxPx: 28,
    secondaryParallaxPx: 36,
    enableGeometricAnimation: true,
    enableNumberAnimation: true,
    enableMagneticCta: true,
    magneticIntensityPx: 9,
  },
}

function sanitizeCtaTarget(href: string | null | undefined, fallback: string): string {
  if (!href) return fallback
  const trimmed = href.trim()
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    return trimmed
  }
  return sanitizeSafeUrl(trimmed) ?? fallback
}

function normalizeMobileBlockOrder(order: AboutMobileBlockKey[] | undefined): AboutMobileBlockKey[] {
  const unique = new Set<AboutMobileBlockKey>()
  if (Array.isArray(order)) {
    for (const key of order) {
      if (VALID_MOBILE_ORDER.includes(key)) {
        unique.add(key)
      }
    }
  }
  for (const fallbackKey of VALID_MOBILE_ORDER) {
    unique.add(fallbackKey)
  }
  return Array.from(unique)
}

export function sanitizeAboutUsConfig(raw: AboutUsSectionConfig): AboutUsSectionConfig {
  const c = CMS_CONSTRAINTS.aboutUs

  const headingLines = [...raw.content.headingLines]
    .sort((a, b) => a.order - b.order)
    .map((line, index) => ({
      ...line,
      text: line.text.trim(),
      order: index,
    }))
    .filter((line) => line.text.length > 0)

  const contentBlocks = [...raw.content.contentBlocks]
    .sort((a, b) => a.order - b.order)
    .map((block, index) => ({
      ...block,
      text: block.text.trim(),
      highlightPhrases: Array.isArray(block.highlightPhrases)
        ? block.highlightPhrases.map((p) => p.trim()).filter((p) => p.length > 0)
        : [],
      order: index,
    }))
    .filter((block) => block.text.length > 0)

  const disciplines = [...raw.content.disciplines]
    .sort((a, b) => a.order - b.order)
    .map((disc, index) => ({
      ...disc,
      number: disc.number.trim() || String(index + 1).padStart(2, '0'),
      name: disc.name.trim(),
      order: index,
    }))
    .filter((disc) => disc.name.length > 0)

  const geometricAccents = [...raw.content.geometricAccents]
    .sort((a, b) => a.order - b.order)
    .map((accent, index) => {
      const resolved = resolveSafeColor(accent.color, '')
      return {
        ...accent,
        color: resolved ? accent.color : ({ kind: 'token', token: 'lime' } as const),
        order: index,
      }
    })

  return {
    ...raw,
    content: {
      ...raw.content,
      headingLines,
      primaryStatement: raw.content.primaryStatement.trim(),
      contentBlocks,
      disciplinesCountOverride: raw.content.disciplinesCountOverride?.trim() || null,
      supportingStatement: raw.content.supportingStatement.trim(),
      disciplines,
      primaryImage: {
        ...raw.content.primaryImage,
        objectPosition: raw.content.primaryImage.objectPosition.trim() || '50% 50%',
      },
      secondaryImage: {
        ...raw.content.secondaryImage,
        objectPosition: raw.content.secondaryImage.objectPosition.trim() || '50% 50%',
      },
      primaryCta: {
        ...raw.content.primaryCta,
        label: raw.content.primaryCta.label.trim() || 'Our process',
        href: sanitizeCtaTarget(raw.content.primaryCta.href, '#process'),
      },
      secondaryCta: {
        ...raw.content.secondaryCta,
        label: raw.content.secondaryCta.label.trim() || "Let's talk",
        href: sanitizeCtaTarget(raw.content.secondaryCta.href, '#contact'),
      },
      geometricAccents,
    },
    desktop: {
      ...raw.desktop,
      headingSizePx: clamp(
        raw.desktop.headingSizePx,
        c.desktop.headingSizePx.min,
        c.desktop.headingSizePx.max,
      ),
      headingLineHeight: clamp(raw.desktop.headingLineHeight, 0.9, 1.25),
      statementSizePx: clamp(
        raw.desktop.statementSizePx,
        c.desktop.statementSizePx.min,
        c.desktop.statementSizePx.max,
      ),
      descriptionSizePx: clamp(
        raw.desktop.descriptionSizePx,
        c.desktop.descriptionSizePx.min,
        c.desktop.descriptionSizePx.max,
      ),
      disciplinesNumberSizePx: clamp(
        raw.desktop.disciplinesNumberSizePx,
        c.desktop.disciplinesNumberSizePx.min,
        c.desktop.disciplinesNumberSizePx.max,
      ),
      paddingTop: clamp(raw.desktop.paddingTop, c.desktop.paddingY.min, c.desktop.paddingY.max),
      paddingBottom: clamp(raw.desktop.paddingBottom, c.desktop.paddingY.min, c.desktop.paddingY.max),
      paddingX: clamp(raw.desktop.paddingX, c.desktop.paddingX.min, c.desktop.paddingX.max),
      contentGapPx: clamp(raw.desktop.contentGapPx, c.desktop.contentGapPx.min, c.desktop.contentGapPx.max),
      artworkSizePx: clamp(raw.desktop.artworkSizePx, c.desktop.artworkSizePx.min, c.desktop.artworkSizePx.max),
    },
    mobile: {
      ...raw.mobile,
      headingSizePx: clamp(
        raw.mobile.headingSizePx,
        c.mobile.headingSizePx.min,
        c.mobile.headingSizePx.max,
      ),
      headingLineHeight: clamp(raw.mobile.headingLineHeight, 0.92, 1.3),
      statementSizePx: clamp(
        raw.mobile.statementSizePx,
        c.mobile.statementSizePx.min,
        c.mobile.statementSizePx.max,
      ),
      descriptionSizePx: clamp(
        raw.mobile.descriptionSizePx,
        c.mobile.descriptionSizePx.min,
        c.mobile.descriptionSizePx.max,
      ),
      disciplinesNumberSizePx: clamp(
        raw.mobile.disciplinesNumberSizePx,
        c.mobile.disciplinesNumberSizePx.min,
        c.mobile.disciplinesNumberSizePx.max,
      ),
      paddingTop: clamp(raw.mobile.paddingTop, c.mobile.paddingY.min, c.mobile.paddingY.max),
      paddingBottom: clamp(raw.mobile.paddingBottom, c.mobile.paddingY.min, c.mobile.paddingY.max),
      paddingX: clamp(raw.mobile.paddingX, c.mobile.paddingX.min, c.mobile.paddingX.max),
      contentGapPx: clamp(raw.mobile.contentGapPx, c.mobile.contentGapPx.min, c.mobile.contentGapPx.max),
      artworkSizePx: clamp(raw.mobile.artworkSizePx, c.mobile.artworkSizePx.min, c.mobile.artworkSizePx.max),
      blockOrder: normalizeMobileBlockOrder(raw.mobile.blockOrder),
    },
    design: {
      ...raw.design,
      borderRadiusPx: clamp(
        raw.design.borderRadiusPx,
        c.desktop.borderRadiusPx.min,
        c.desktop.borderRadiusPx.max,
      ),
    },
    animation: {
      ...raw.animation,
      headingEntranceDurationSec: clamp(
        raw.animation.headingEntranceDurationSec,
        c.animation.headingEntranceDurationSec.min,
        c.animation.headingEntranceDurationSec.max,
      ),
      imageMaskDurationMs: clamp(
        raw.animation.imageMaskDurationMs,
        c.animation.imageMaskDurationMs.min,
        c.animation.imageMaskDurationMs.max,
      ),
      imageMaskStaggerMs: clamp(
        raw.animation.imageMaskStaggerMs,
        c.animation.imageMaskStaggerMs.min,
        c.animation.imageMaskStaggerMs.max,
      ),
      primaryParallaxPx: clamp(
        raw.animation.primaryParallaxPx,
        c.animation.primaryParallaxPx.min,
        c.animation.primaryParallaxPx.max,
      ),
      secondaryParallaxPx: clamp(
        raw.animation.secondaryParallaxPx,
        c.animation.secondaryParallaxPx.min,
        c.animation.secondaryParallaxPx.max,
      ),
      textRevealScrub: clamp(
        raw.animation.textRevealScrub,
        c.animation.textRevealScrub.min,
        c.animation.textRevealScrub.max,
      ),
      magneticIntensityPx: clamp(
        raw.animation.magneticIntensityPx,
        c.animation.magneticIntensityPx.min,
        c.animation.magneticIntensityPx.max,
      ),
    },
  }
}

export function addAboutContentBlock(
  config: AboutUsSectionConfig,
  block: Omit<AboutContentBlock, 'id' | 'order'> & { id?: string },
): AboutUsSectionConfig {
  const nextOrder = config.content.contentBlocks.length
  const newBlock: AboutContentBlock = {
    id: block.id ?? `about-block-${Date.now()}`,
    role: block.role,
    text: block.text,
    highlightPhrases: block.highlightPhrases,
    enabled: block.enabled,
    order: nextOrder,
  }
  return sanitizeAboutUsConfig({
    ...config,
    content: {
      ...config.content,
      contentBlocks: [...config.content.contentBlocks, newBlock],
    },
  })
}

export function updateAboutContentBlock(
  config: AboutUsSectionConfig,
  blockId: string,
  patch: Partial<AboutContentBlock>,
): AboutUsSectionConfig {
  return sanitizeAboutUsConfig({
    ...config,
    content: {
      ...config.content,
      contentBlocks: config.content.contentBlocks.map((block) =>
        block.id === blockId ? { ...block, ...patch } : block,
      ),
    },
  })
}

export function deleteAboutContentBlock(
  config: AboutUsSectionConfig,
  blockId: string,
): AboutUsSectionConfig {
  return sanitizeAboutUsConfig({
    ...config,
    content: {
      ...config.content,
      contentBlocks: config.content.contentBlocks
        .filter((block) => block.id !== blockId)
        .map((block, order) => ({ ...block, order })),
    },
  })
}

export function duplicateAboutContentBlock(
  config: AboutUsSectionConfig,
  blockId: string,
): AboutUsSectionConfig {
  const targetIndex = config.content.contentBlocks.findIndex((b) => b.id === blockId)
  if (targetIndex < 0) return config
  const target = config.content.contentBlocks[targetIndex]
  const clone: AboutContentBlock = {
    ...target,
    id: `${target.id}-copy-${Date.now()}`,
    order: targetIndex + 1,
  }
  const next = [...config.content.contentBlocks]
  next.splice(targetIndex + 1, 0, clone)
  return sanitizeAboutUsConfig({
    ...config,
    content: {
      ...config.content,
      contentBlocks: next.map((b, order) => ({ ...b, order })),
    },
  })
}

export function reorderAboutContentBlocks(
  config: AboutUsSectionConfig,
  orderedIds: string[],
): AboutUsSectionConfig {
  const byId = new Map(config.content.contentBlocks.map((b) => [b.id, b]))
  const reordered: AboutContentBlock[] = []
  for (const id of orderedIds) {
    const match = byId.get(id)
    if (match) reordered.push(match)
  }
  for (const b of config.content.contentBlocks) {
    if (!orderedIds.includes(b.id)) reordered.push(b)
  }
  return sanitizeAboutUsConfig({
    ...config,
    content: {
      ...config.content,
      contentBlocks: reordered.map((b, order) => ({ ...b, order })),
    },
  })
}

export function toggleAboutContentBlock(
  config: AboutUsSectionConfig,
  blockId: string,
  enabled?: boolean,
): AboutUsSectionConfig {
  return updateAboutContentBlock(config, blockId, {
    enabled:
      enabled ??
      !config.content.contentBlocks.find((b) => b.id === blockId)?.enabled,
  })
}

export function updateAboutDiscipline(
  config: AboutUsSectionConfig,
  disciplineId: string,
  patch: Partial<AboutDisciplineItem>,
): AboutUsSectionConfig {
  return sanitizeAboutUsConfig({
    ...config,
    content: {
      ...config.content,
      disciplines: config.content.disciplines.map((d) =>
        d.id === disciplineId ? { ...d, ...patch } : d,
      ),
    },
  })
}

export function toggleAboutDiscipline(
  config: AboutUsSectionConfig,
  disciplineId: string,
  enabled?: boolean,
): AboutUsSectionConfig {
  return updateAboutDiscipline(config, disciplineId, {
    enabled:
      enabled ??
      !config.content.disciplines.find((d) => d.id === disciplineId)?.enabled,
  })
}

export function updateAboutHeadingLine(
  config: AboutUsSectionConfig,
  lineId: string,
  patch: Partial<AboutHeadingLine>,
): AboutUsSectionConfig {
  return sanitizeAboutUsConfig({
    ...config,
    content: {
      ...config.content,
      headingLines: config.content.headingLines.map((line) =>
        line.id === lineId ? { ...line, ...patch } : line,
      ),
    },
  })
}

export function updateAboutGeometricAccent(
  config: AboutUsSectionConfig,
  accentId: string,
  patch: Partial<AboutGeometricAccentItem>,
): AboutUsSectionConfig {
  return sanitizeAboutUsConfig({
    ...config,
    content: {
      ...config.content,
      geometricAccents: config.content.geometricAccents.map((accent) =>
        accent.id === accentId ? { ...accent, ...patch } : accent,
      ),
    },
  })
}
