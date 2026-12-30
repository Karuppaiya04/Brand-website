import { defaultImpactStatistics } from '../../data/resultsImpact'
import { resolveSafeColor } from './trustedBrands.config'
import {
  CMS_CONSTRAINTS,
  type ImpactStatisticItem,
  type ResultsImpactSectionConfig,
} from '../../types/cms'

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

export const resultsImpactConfig: ResultsImpactSectionConfig = {
  id: 'results-impact',
  type: 'results_impact',
  visible: false,
  displayOrder: 7,
  content: {
    showHeading: true,
    showDescription: false,
    headingLine1: 'What you',
    headingHighlight: 'get.',
    description:
      'Clear files and ready-to-launch assets with zero complicated handoffs.',
    fallbackHeadline: 'Five services under one roof.',
    fallbackBody:
      'Branding, Content Production, Video Editing, Graphic Design and Social Media — made by one team.',
    statistics: defaultImpactStatistics,
  },
  design: {
    visible: true,
    backgroundColor: { kind: 'token', token: 'ink' },
    gradientPreset: 'none',
    headingColor: { kind: 'token', token: 'white' },
    bodyColor: { kind: 'token', token: 'muted' },
    accentColor: { kind: 'token', token: 'lime' },
    buttonBgColor: { kind: 'token', token: 'lime' },
    buttonTextColor: { kind: 'token', token: 'ink' },
    borderColor: { kind: 'hex', value: '#FFFFFF1A' },
    headingWeight: 700,
    bodyWeight: 500,
    textAlign: 'left',
    maxWidth: 'studio',
    cardSpacingPx: 20,
    borderRadiusPx: 18,
    imageAspectRatio: '1/1',
    columnCount: 12,
    highlightColor: { kind: 'token', token: 'lime' },
    descriptionColor: { kind: 'token', token: 'muted' },
    showGeometricAccents: true,
  },
  desktop: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 16,
    paddingX: 0,
    paddingTop: 40,
    paddingBottom: 42,
    columns: 12,
    imagePosition: 'top',
    imageAspectRatio: '1/1',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 16,
    animationIntensity: 'standard',
    headingSizePx: 48,
    numberSizePx: 68,
    labelSizePx: 16,
    cardMinHeightPx: 140,
    cardPaddingPx: 20,
    cardGapPx: 16,
    borderRadiusPx: 16,
    artworkSizePx: 42,
  },
  mobile: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 14,
    paddingX: 18,
    paddingTop: 28,
    paddingBottom: 28,
    columns: 2,
    imagePosition: 'top',
    imageAspectRatio: '1/1',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 12,
    animationIntensity: 'subtle',
    headingSizePx: 30,
    numberSizePx: 42,
    labelSizePx: 14,
    cardMinHeightPx: 112,
    cardPaddingPx: 15,
    cardGapPx: 12,
    borderRadiusPx: 14,
    artworkSizePx: 28,
    showArtwork: true,
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    entrancePreset: 'mask-reveal',
    durationSec: 0.9,
    delaySec: 0,
    staggerSec: 0.09,
    parallaxIntensity: 8,
    scrollIntensity: 1,
    marqueeSpeedSec: 28,
    marqueeDirection: 'left',
    carouselAutoplay: false,
    carouselIntervalMs: 5000,
    hoverEffect: 'lift',
    enableEntrance: true,
    enableCounterAnimation: true,
    counterStartValue: 0,
    counterDurationSec: 1.5,
    counterEase: 'power3.out',
    replayOnScroll: false,
    enableGeometricAnimation: true,
    geometricRotationIntensity: 1,
    enableHoverAnimation: true,
    hoverScaleIntensity: 1.015,
  },
}

export function formatStatisticValue(
  value: number,
  options: Pick<
    ImpactStatisticItem,
    'prefix' | 'suffix' | 'decimals' | 'padDigits' | 'compactFormat'
  >,
): string {
  const safeVal = Number.isFinite(value) ? value : 0
  let formatted: string

  if (options.compactFormat) {
    formatted = new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: Math.max(0, Math.min(2, options.decimals || 1)),
    }).format(safeVal)
  } else if (options.decimals > 0) {
    formatted = safeVal.toLocaleString('en-US', {
      minimumFractionDigits: options.decimals,
      maximumFractionDigits: options.decimals,
    })
  } else {
    const rounded = Math.round(safeVal)
    formatted =
      options.padDigits > 1
        ? String(rounded).padStart(options.padDigits, '0')
        : rounded.toLocaleString('en-US')
  }

  return `${options.prefix ?? ''}${formatted}${options.suffix ?? ''}`
}

export function sanitizeResultsImpactConfig(
  raw?: Partial<ResultsImpactSectionConfig>,
): ResultsImpactSectionConfig {
  const r = CMS_CONSTRAINTS.resultsImpact

  const statistics = (raw?.content?.statistics ?? resultsImpactConfig.content.statistics).map(
    (item, idx) => ({
      ...item,
      displayOrder: Number.isFinite(item.displayOrder) ? item.displayOrder : idx,
      decimals: clamp(item.decimals ?? 0, 0, 3),
      padDigits: clamp(item.padDigits ?? 0, 0, 4),
      animationDurationSec: clamp(
        item.animationDurationSec ?? resultsImpactConfig.animation.counterDurationSec,
        r.counterDurationSec.min,
        r.counterDurationSec.max,
      ),
    }),
  )

  const content = {
    ...resultsImpactConfig.content,
    ...raw?.content,
    statistics,
  }

  const design = {
    ...resultsImpactConfig.design,
    ...raw?.design,
  }

  const desktop = {
    ...resultsImpactConfig.desktop,
    ...raw?.desktop,
    headingSizePx: clamp(
      raw?.desktop?.headingSizePx ?? resultsImpactConfig.desktop.headingSizePx,
      r.desktop.headingSizePx.min,
      r.desktop.headingSizePx.max,
    ),
    numberSizePx: clamp(
      raw?.desktop?.numberSizePx ?? resultsImpactConfig.desktop.numberSizePx,
      r.desktop.numberSizePx.min,
      r.desktop.numberSizePx.max,
    ),
    labelSizePx: clamp(
      raw?.desktop?.labelSizePx ?? resultsImpactConfig.desktop.labelSizePx,
      r.desktop.labelSizePx.min,
      r.desktop.labelSizePx.max,
    ),
    cardMinHeightPx: clamp(
      raw?.desktop?.cardMinHeightPx ?? resultsImpactConfig.desktop.cardMinHeightPx,
      r.desktop.cardMinHeightPx.min,
      r.desktop.cardMinHeightPx.max,
    ),
    cardPaddingPx: clamp(
      raw?.desktop?.cardPaddingPx ?? resultsImpactConfig.desktop.cardPaddingPx,
      r.desktop.cardPaddingPx.min,
      r.desktop.cardPaddingPx.max,
    ),
    cardGapPx: clamp(
      raw?.desktop?.cardGapPx ?? resultsImpactConfig.desktop.cardGapPx,
      r.desktop.cardGapPx.min,
      r.desktop.cardGapPx.max,
    ),
    artworkSizePx: clamp(
      raw?.desktop?.artworkSizePx ?? resultsImpactConfig.desktop.artworkSizePx,
      r.desktop.artworkSizePx.min,
      r.desktop.artworkSizePx.max,
    ),
    paddingTop: clamp(
      raw?.desktop?.paddingTop ?? resultsImpactConfig.desktop.paddingTop,
      r.desktop.paddingY.min,
      r.desktop.paddingY.max,
    ),
    paddingBottom: clamp(
      raw?.desktop?.paddingBottom ?? resultsImpactConfig.desktop.paddingBottom,
      r.desktop.paddingY.min,
      r.desktop.paddingY.max,
    ),
    paddingX: clamp(
      raw?.desktop?.paddingX ?? resultsImpactConfig.desktop.paddingX,
      r.desktop.paddingX.min,
      r.desktop.paddingX.max,
    ),
  }

  const mobile = {
    ...resultsImpactConfig.mobile,
    ...raw?.mobile,
    columns: clamp(raw?.mobile?.columns ?? resultsImpactConfig.mobile.columns, 1, 2),
    headingSizePx: clamp(
      raw?.mobile?.headingSizePx ?? resultsImpactConfig.mobile.headingSizePx,
      r.mobile.headingSizePx.min,
      r.mobile.headingSizePx.max,
    ),
    numberSizePx: clamp(
      raw?.mobile?.numberSizePx ?? resultsImpactConfig.mobile.numberSizePx,
      r.mobile.numberSizePx.min,
      r.mobile.numberSizePx.max,
    ),
    labelSizePx: clamp(
      raw?.mobile?.labelSizePx ?? resultsImpactConfig.mobile.labelSizePx,
      r.mobile.labelSizePx.min,
      r.mobile.labelSizePx.max,
    ),
    cardMinHeightPx: clamp(
      raw?.mobile?.cardMinHeightPx ?? resultsImpactConfig.mobile.cardMinHeightPx,
      r.mobile.cardMinHeightPx.min,
      r.mobile.cardMinHeightPx.max,
    ),
    cardPaddingPx: clamp(
      raw?.mobile?.cardPaddingPx ?? resultsImpactConfig.mobile.cardPaddingPx,
      r.mobile.cardPaddingPx.min,
      r.mobile.cardPaddingPx.max,
    ),
    cardGapPx: clamp(
      raw?.mobile?.cardGapPx ?? resultsImpactConfig.mobile.cardGapPx,
      r.mobile.cardGapPx.min,
      r.mobile.cardGapPx.max,
    ),
    artworkSizePx: clamp(
      raw?.mobile?.artworkSizePx ?? resultsImpactConfig.mobile.artworkSizePx,
      r.mobile.artworkSizePx.min,
      r.mobile.artworkSizePx.max,
    ),
    paddingTop: clamp(
      raw?.mobile?.paddingTop ?? resultsImpactConfig.mobile.paddingTop,
      r.mobile.paddingY.min,
      r.mobile.paddingY.max,
    ),
    paddingBottom: clamp(
      raw?.mobile?.paddingBottom ?? resultsImpactConfig.mobile.paddingBottom,
      r.mobile.paddingY.min,
      r.mobile.paddingY.max,
    ),
    paddingX: clamp(
      raw?.mobile?.paddingX ?? resultsImpactConfig.mobile.paddingX,
      r.mobile.paddingX.min,
      r.mobile.paddingX.max,
    ),
  }

  const animation = {
    ...resultsImpactConfig.animation,
    ...raw?.animation,
    counterDurationSec: clamp(
      raw?.animation?.counterDurationSec ?? resultsImpactConfig.animation.counterDurationSec,
      r.counterDurationSec.min,
      r.counterDurationSec.max,
    ),
    hoverScaleIntensity: clamp(
      raw?.animation?.hoverScaleIntensity ?? resultsImpactConfig.animation.hoverScaleIntensity,
      r.hoverScale.min,
      r.hoverScale.max,
    ),
  }

  return {
    id: raw?.id ?? resultsImpactConfig.id,
    type: 'results_impact',
    visible: raw?.visible ?? resultsImpactConfig.visible,
    displayOrder: raw?.displayOrder ?? resultsImpactConfig.displayOrder,
    content,
    design,
    desktop,
    mobile,
    animation,
  }
}

export function resolveImpactSectionColors(design: ResultsImpactSectionConfig['design']) {
  return {
    bg: resolveSafeColor(design.backgroundColor, '#08080C'),
    heading: resolveSafeColor(design.headingColor, '#FFFFFF'),
    highlight: resolveSafeColor(design.highlightColor, '#DAFF55'),
    desc: resolveSafeColor(design.descriptionColor, '#B5B5C2'),
    border: resolveSafeColor(design.borderColor, 'rgba(255,255,255,0.1)'),
  }
}

export function resolveImpactCardColors(item: ImpactStatisticItem) {
  return {
    bg: resolveSafeColor(item.backgroundColor, '#0232F8'),
    fg: resolveSafeColor(item.textColor, '#FFFFFF'),
    art: resolveSafeColor(item.artworkColor, '#DAFF55'),
  }
}

/* -------------------------------------------------------------------------- */
/* CMS Collection Mutators — Statistics                                       */
/* -------------------------------------------------------------------------- */

function reindexStats(items: ImpactStatisticItem[]): ImpactStatisticItem[] {
  return items.map((item, idx) => ({ ...item, displayOrder: idx }))
}

export function addImpactStatistic(
  items: ImpactStatisticItem[],
  payload: Omit<ImpactStatisticItem, 'id' | 'displayOrder'>,
): ImpactStatisticItem[] {
  const next: ImpactStatisticItem = {
    ...payload,
    id: `impact-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    displayOrder: items.length,
  }
  return reindexStats([...items, next])
}

export function updateImpactStatistic(
  items: ImpactStatisticItem[],
  id: string,
  patch: Partial<Omit<ImpactStatisticItem, 'id'>>,
): ImpactStatisticItem[] {
  return reindexStats(items.map((item) => (item.id === id ? { ...item, ...patch } : item)))
}

export function deleteImpactStatistic(
  items: ImpactStatisticItem[],
  id: string,
): ImpactStatisticItem[] {
  return reindexStats(items.filter((item) => item.id !== id))
}

export function duplicateImpactStatistic(
  items: ImpactStatisticItem[],
  id: string,
): ImpactStatisticItem[] {
  const idx = items.findIndex((i) => i.id === id)
  if (idx === -1) return items
  const source = items[idx]
  const copy: ImpactStatisticItem = {
    ...source,
    id: `${source.id}-copy-${Math.random().toString(36).slice(2, 6)}`,
    label: `${source.label} (Copy)`,
  }
  return reindexStats([...items.slice(0, idx + 1), copy, ...items.slice(idx + 1)])
}

export function reorderImpactStatistics(
  items: ImpactStatisticItem[],
  fromIndex: number,
  toIndex: number,
): ImpactStatisticItem[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length
  ) {
    return items
  }
  const next = [...items]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return reindexStats(next)
}

export function toggleImpactStatisticVisibility(
  items: ImpactStatisticItem[],
  id: string,
): ImpactStatisticItem[] {
  return items.map((item) => (item.id === id ? { ...item, visible: !item.visible } : item))
}
