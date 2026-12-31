import { defaultTypographyMarqueeRows } from '../../data/typographyMarquee'
import { resolveSafeColor } from './trustedBrands.config'
import {
  CMS_CONSTRAINTS,
  type MarqueeBandItem,
  type TypographyMarqueeRowConfig,
  type TypographyMarqueeSectionConfig,
} from '../../types/cms'

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

export const typographyMarqueeConfig: TypographyMarqueeSectionConfig = {
  id: 'disciplines-marquee',
  type: 'marquee_band',
  visible: true,
  displayOrder: 4,
  content: {
    ariaLabel: 'Creative agency disciplines',
    rows: defaultTypographyMarqueeRows,
  },
  design: {
    visible: true,
    backgroundColor: { kind: 'token', token: 'white' },
    gradientPreset: 'none',
    headingColor: { kind: 'token', token: 'deep' },
    bodyColor: { kind: 'token', token: 'electric' },
    accentColor: { kind: 'token', token: 'electric' },
    buttonBgColor: { kind: 'token', token: 'electric' },
    buttonTextColor: { kind: 'token', token: 'white' },
    borderColor: { kind: 'hex', value: '#0232F81A' },
    headingWeight: 700,
    bodyWeight: 700,
    textAlign: 'left',
    maxWidth: 'full',
    cardSpacingPx: 16,
    borderRadiusPx: 0,
    imageAspectRatio: '1/1',
    columnCount: 1,
    solidTextColor: { kind: 'token', token: 'deep' },
    outlineColor: { kind: 'token', token: 'electric' },
    outlineWidthPx: 1.5,
    fontFamily: 'display',
    letterSpacingEm: -0.048,
    textTransform: 'uppercase',
    edgeFadeEnabled: true,
    edgeFadeWidthPct: 6,
  },
  desktop: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 16,
    paddingX: 0,
    paddingTop: 18,
    paddingBottom: 18,
    columns: 1,
    imagePosition: 'top',
    imageAspectRatio: '1/1',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 40,
    animationIntensity: 'standard',
    fontSizePx: 96,
    textGapPx: 42,
    separatorSizePx: 44,
    rowGapPx: 10,
  },
  mobile: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 14,
    paddingX: 0,
    paddingTop: 14,
    paddingBottom: 14,
    columns: 1,
    imagePosition: 'top',
    imageAspectRatio: '1/1',
    contentAlign: 'left',
    cardWidth: 'regular',
    carouselSpacingPx: 20,
    animationIntensity: 'subtle',
    fontSizePx: 42,
    textGapPx: 20,
    separatorSizePx: 22,
    rowGapPx: 8,
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    entrancePreset: 'mask-reveal',
    durationSec: 0.75,
    delaySec: 0,
    staggerSec: 0.1,
    parallaxIntensity: 0,
    scrollIntensity: 0.85,
    marqueeSpeedSec: 26,
    marqueeDirection: 'left',
    carouselAutoplay: false,
    carouselIntervalMs: 5000,
    hoverEffect: 'none',
    pauseOnHover: true,
    enableEntrance: true,
    entranceDurationSec: 0.75,
    enableShapeAnimation: true,
    enableScrollVelocity: true,
    scrollVelocityIntensity: 0.75,
    showPlayPauseControl: false,
  },
}

export function sanitizeTypographyMarqueeConfig(
  raw?: Partial<TypographyMarqueeSectionConfig>,
): TypographyMarqueeSectionConfig {
  const tm = CMS_CONSTRAINTS.typographyMarquee

  const rows = (raw?.content?.rows ?? typographyMarqueeConfig.content.rows).map((row, idx) => ({
    ...row,
    displayOrder: Number.isFinite(row.displayOrder) ? row.displayOrder : idx,
    speedSec: clamp(row.speedSec, tm.rowSpeedSec.min, tm.rowSpeedSec.max),
    items: (row.items ?? []).map((item, iIdx) => ({
      ...item,
      text: item.text.trim() || 'Creative Discipline',
      displayOrder: Number.isFinite(item.displayOrder) ? item.displayOrder : iIdx,
    })),
  }))

  const content = {
    ...typographyMarqueeConfig.content,
    ...raw?.content,
    rows,
  }

  const design = {
    ...typographyMarqueeConfig.design,
    ...raw?.design,
    outlineWidthPx: clamp(
      raw?.design?.outlineWidthPx ?? typographyMarqueeConfig.design.outlineWidthPx,
      tm.outlineWidthPx.min,
      tm.outlineWidthPx.max,
    ),
    letterSpacingEm: clamp(
      raw?.design?.letterSpacingEm ?? typographyMarqueeConfig.design.letterSpacingEm,
      tm.letterSpacingEm.min,
      tm.letterSpacingEm.max,
    ),
    edgeFadeWidthPct: clamp(
      raw?.design?.edgeFadeWidthPct ?? typographyMarqueeConfig.design.edgeFadeWidthPct,
      0,
      16,
    ),
  }

  const desktop = {
    ...typographyMarqueeConfig.desktop,
    ...raw?.desktop,
    fontSizePx: clamp(
      raw?.desktop?.fontSizePx ?? typographyMarqueeConfig.desktop.fontSizePx,
      tm.desktop.fontSizePx.min,
      tm.desktop.fontSizePx.max,
    ),
    textGapPx: clamp(
      raw?.desktop?.textGapPx ?? typographyMarqueeConfig.desktop.textGapPx,
      tm.desktop.textGapPx.min,
      tm.desktop.textGapPx.max,
    ),
    separatorSizePx: clamp(
      raw?.desktop?.separatorSizePx ?? typographyMarqueeConfig.desktop.separatorSizePx,
      tm.desktop.separatorSizePx.min,
      tm.desktop.separatorSizePx.max,
    ),
    rowGapPx: clamp(
      raw?.desktop?.rowGapPx ?? typographyMarqueeConfig.desktop.rowGapPx,
      tm.desktop.rowGapPx.min,
      tm.desktop.rowGapPx.max,
    ),
    paddingTop: clamp(
      raw?.desktop?.paddingTop ?? typographyMarqueeConfig.desktop.paddingTop,
      tm.desktop.paddingY.min,
      tm.desktop.paddingY.max,
    ),
    paddingBottom: clamp(
      raw?.desktop?.paddingBottom ?? typographyMarqueeConfig.desktop.paddingBottom,
      tm.desktop.paddingY.min,
      tm.desktop.paddingY.max,
    ),
  }

  const mobile = {
    ...typographyMarqueeConfig.mobile,
    ...raw?.mobile,
    fontSizePx: clamp(
      raw?.mobile?.fontSizePx ?? typographyMarqueeConfig.mobile.fontSizePx,
      tm.mobile.fontSizePx.min,
      tm.mobile.fontSizePx.max,
    ),
    textGapPx: clamp(
      raw?.mobile?.textGapPx ?? typographyMarqueeConfig.mobile.textGapPx,
      tm.mobile.textGapPx.min,
      tm.mobile.textGapPx.max,
    ),
    separatorSizePx: clamp(
      raw?.mobile?.separatorSizePx ?? typographyMarqueeConfig.mobile.separatorSizePx,
      tm.mobile.separatorSizePx.min,
      tm.mobile.separatorSizePx.max,
    ),
    rowGapPx: clamp(
      raw?.mobile?.rowGapPx ?? typographyMarqueeConfig.mobile.rowGapPx,
      tm.mobile.rowGapPx.min,
      tm.mobile.rowGapPx.max,
    ),
    paddingTop: clamp(
      raw?.mobile?.paddingTop ?? typographyMarqueeConfig.mobile.paddingTop,
      tm.mobile.paddingY.min,
      tm.mobile.paddingY.max,
    ),
    paddingBottom: clamp(
      raw?.mobile?.paddingBottom ?? typographyMarqueeConfig.mobile.paddingBottom,
      tm.mobile.paddingY.min,
      tm.mobile.paddingY.max,
    ),
  }

  const animation = {
    ...typographyMarqueeConfig.animation,
    ...raw?.animation,
    entranceDurationSec: clamp(
      raw?.animation?.entranceDurationSec ??
        typographyMarqueeConfig.animation.entranceDurationSec,
      tm.entranceDurationSec.min,
      tm.entranceDurationSec.max,
    ),
    scrollVelocityIntensity: clamp(
      raw?.animation?.scrollVelocityIntensity ??
        typographyMarqueeConfig.animation.scrollVelocityIntensity,
      tm.scrollVelocityIntensity.min,
      tm.scrollVelocityIntensity.max,
    ),
  }

  return {
    id: raw?.id ?? typographyMarqueeConfig.id,
    type: 'marquee_band',
    visible: raw?.visible ?? typographyMarqueeConfig.visible,
    displayOrder: raw?.displayOrder ?? typographyMarqueeConfig.displayOrder,
    content,
    design,
    desktop,
    mobile,
    animation,
  }
}

export function resolveMarqueeColors(design: TypographyMarqueeSectionConfig['design']) {
  return {
    bg: resolveSafeColor(design.backgroundColor, '#08080C'),
    solid: resolveSafeColor(design.solidTextColor, '#FFFFFF'),
    outline: resolveSafeColor(design.outlineColor, '#F0E3F5'),
  }
}

/* -------------------------------------------------------------------------- */
/* CMS Mutators — Rows & Text Items (Add, Edit, Delete, Duplicate, Reorder)   */
/* -------------------------------------------------------------------------- */

function reindexRows(rows: TypographyMarqueeRowConfig[]): TypographyMarqueeRowConfig[] {
  return rows.map((row, idx) => ({ ...row, displayOrder: idx }))
}

function reindexItems(items: MarqueeBandItem[]): MarqueeBandItem[] {
  return items.map((item, idx) => ({ ...item, displayOrder: idx }))
}

export function addMarqueeRow(
  rows: TypographyMarqueeRowConfig[],
  payload: Omit<TypographyMarqueeRowConfig, 'id' | 'displayOrder'>,
): TypographyMarqueeRowConfig[] {
  const next: TypographyMarqueeRowConfig = {
    ...payload,
    id: `tm-row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    displayOrder: rows.length,
    items: reindexItems(payload.items),
  }
  return reindexRows([...rows, next])
}

export function deleteMarqueeRow(
  rows: TypographyMarqueeRowConfig[],
  rowId: string,
): TypographyMarqueeRowConfig[] {
  return reindexRows(rows.filter((r) => r.id !== rowId))
}

export function addMarqueeTextItem(
  rows: TypographyMarqueeRowConfig[],
  rowId: string,
  payload: Omit<MarqueeBandItem, 'id' | 'displayOrder'>,
): TypographyMarqueeRowConfig[] {
  return rows.map((row) =>
    row.id === rowId
      ? {
          ...row,
          items: reindexItems([
            ...row.items,
            {
              ...payload,
              id: `tm-item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              displayOrder: row.items.length,
            },
          ]),
        }
      : row,
  )
}

export function updateMarqueeTextItem(
  rows: TypographyMarqueeRowConfig[],
  rowId: string,
  itemId: string,
  patch: Partial<Omit<MarqueeBandItem, 'id'>>,
): TypographyMarqueeRowConfig[] {
  return rows.map((row) =>
    row.id === rowId
      ? {
          ...row,
          items: reindexItems(
            row.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
          ),
        }
      : row,
  )
}

export function deleteMarqueeTextItem(
  rows: TypographyMarqueeRowConfig[],
  rowId: string,
  itemId: string,
): TypographyMarqueeRowConfig[] {
  return rows.map((row) =>
    row.id === rowId
      ? { ...row, items: reindexItems(row.items.filter((item) => item.id !== itemId)) }
      : row,
  )
}

export function duplicateMarqueeTextItem(
  rows: TypographyMarqueeRowConfig[],
  rowId: string,
  itemId: string,
): TypographyMarqueeRowConfig[] {
  return rows.map((row) => {
    if (row.id !== rowId) return row
    const idx = row.items.findIndex((i) => i.id === itemId)
    if (idx === -1) return row
    const source = row.items[idx]
    const copy: MarqueeBandItem = {
      ...source,
      id: `${source.id}-copy-${Math.random().toString(36).slice(2, 6)}`,
    }
    return {
      ...row,
      items: reindexItems([...row.items.slice(0, idx + 1), copy, ...row.items.slice(idx + 1)]),
    }
  })
}

export function reorderMarqueeTextItems(
  rows: TypographyMarqueeRowConfig[],
  rowId: string,
  fromIndex: number,
  toIndex: number,
): TypographyMarqueeRowConfig[] {
  return rows.map((row) => {
    if (
      row.id !== rowId ||
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= row.items.length ||
      toIndex >= row.items.length
    ) {
      return row
    }
    const next = [...row.items]
    const [moved] = next.splice(fromIndex, 1)
    next.splice(toIndex, 0, moved)
    return { ...row, items: reindexItems(next) }
  })
}

export function toggleMarqueeTextItemVisibility(
  rows: TypographyMarqueeRowConfig[],
  rowId: string,
  itemId: string,
): TypographyMarqueeRowConfig[] {
  return rows.map((row) =>
    row.id === rowId
      ? {
          ...row,
          items: row.items.map((item) =>
            item.id === itemId ? { ...item, visible: !item.visible } : item,
          ),
        }
      : row,
  )
}
