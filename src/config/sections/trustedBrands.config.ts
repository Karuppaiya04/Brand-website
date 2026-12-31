import { defaultTrustedBrands } from '../../data/trustedBrands'
import {
  CMS_CONSTRAINTS,
  type BrandColorToken,
  type ColorValue,
  type MediaRef,
  type TrustedBrandLogoItem,
  type TrustedBrandsSectionConfig,
} from '../../types/cms'

const TOKEN_VAR_MAP: Record<BrandColorToken, string> = {
  deep: 'var(--color-deep)',
  electric: 'var(--color-electric)',
  violet: 'var(--color-violet)',
  lavender: 'var(--color-lavender)',
  coral: 'var(--color-coral)',
  royal: 'var(--color-royal)',
  lime: 'var(--color-lime)',
  ink: 'var(--color-ink)',
  panel: 'var(--color-panel)',
  white: 'var(--color-white)',
  muted: 'var(--color-muted)',
}

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

export function resolveSafeColor(color: ColorValue, fallback: string): string {
  if (color.kind === 'token') return TOKEN_VAR_MAP[color.token] ?? fallback
  return HEX_COLOR_RE.test(color.value) ? color.value : fallback
}

export function sanitizeSafeUrl(url: string | null | undefined): string | null {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null
  } catch {
    return null
  }
}

export const trustedBrandsConfig: TrustedBrandsSectionConfig = {
  id: 'trusted-brands',
  type: 'trusted_brands',
  visible: true,
  displayOrder: 1,
  content: {
    ariaLabel: 'Client logos',
    sourceMode: 'inline',
    selectedBrandIds: [],
    logos: defaultTrustedBrands,
  },
  design: {
    visible: true,
    backgroundColor: { kind: 'token', token: 'white' },
    logoOpacity: 0.82,
    hoverColorTreatment: 'original',
    edgeFadeEnabled: true,
    edgeFadeWidthPct: 10,
  },
  desktop: {
    visible: true,
    logoHeightPx: 38,
    logoGapPx: 64,
    paddingTopPx: 20,
    paddingBottomPx: 20,
    paddingXPx: 0,
  },
  mobile: {
    visible: true,
    logoHeightPx: 26,
    logoGapPx: 32,
    paddingTopPx: 14,
    paddingBottomPx: 14,
    paddingXPx: 0,
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    marqueeSpeedSec: 28,
    marqueeDirection: 'left',
    pauseOnHover: true,
    pauseOnFocus: true,
    showPlayPauseControl: false,
    hoverScale: 1.05,
  },
}

/**
 * Normalizes and validates CMS configuration values within safe bounds
 * so admin inputs can never break layout, overflow, or security constraints.
 */
export function sanitizeTrustedBrandsConfig(
  raw?: Partial<TrustedBrandsSectionConfig>,
): TrustedBrandsSectionConfig {
  const b = CMS_CONSTRAINTS.trustedBrands
  const content = {
    ...trustedBrandsConfig.content,
    ...raw?.content,
    logos: (raw?.content?.logos ?? trustedBrandsConfig.content.logos).map((logo, idx) => ({
      ...logo,
      displayOrder: Number.isFinite(logo.displayOrder) ? logo.displayOrder : idx,
      websiteUrl: sanitizeSafeUrl(logo.websiteUrl),
      altText: logo.altText?.trim() || `${logo.brandName} logo`,
    })),
  }

  const design = {
    ...trustedBrandsConfig.design,
    ...raw?.design,
    logoOpacity: clamp(
      raw?.design?.logoOpacity ?? trustedBrandsConfig.design.logoOpacity,
      b.logoOpacity.min,
      b.logoOpacity.max,
    ),
    edgeFadeWidthPct: clamp(
      raw?.design?.edgeFadeWidthPct ?? trustedBrandsConfig.design.edgeFadeWidthPct,
      b.edgeFadeWidthPct.min,
      b.edgeFadeWidthPct.max,
    ),
  }

  const desktop = {
    ...trustedBrandsConfig.desktop,
    ...raw?.desktop,
    logoHeightPx: clamp(
      raw?.desktop?.logoHeightPx ?? trustedBrandsConfig.desktop.logoHeightPx,
      b.desktop.logoHeightPx.min,
      b.desktop.logoHeightPx.max,
    ),
    logoGapPx: clamp(
      raw?.desktop?.logoGapPx ?? trustedBrandsConfig.desktop.logoGapPx,
      b.desktop.logoGapPx.min,
      b.desktop.logoGapPx.max,
    ),
    paddingTopPx: clamp(
      raw?.desktop?.paddingTopPx ?? trustedBrandsConfig.desktop.paddingTopPx,
      b.desktop.paddingY.min,
      b.desktop.paddingY.max,
    ),
    paddingBottomPx: clamp(
      raw?.desktop?.paddingBottomPx ?? trustedBrandsConfig.desktop.paddingBottomPx,
      b.desktop.paddingY.min,
      b.desktop.paddingY.max,
    ),
    paddingXPx: clamp(
      raw?.desktop?.paddingXPx ?? trustedBrandsConfig.desktop.paddingXPx,
      b.desktop.paddingX.min,
      b.desktop.paddingX.max,
    ),
  }

  const mobile = {
    ...trustedBrandsConfig.mobile,
    ...raw?.mobile,
    logoHeightPx: clamp(
      raw?.mobile?.logoHeightPx ?? trustedBrandsConfig.mobile.logoHeightPx,
      b.mobile.logoHeightPx.min,
      b.mobile.logoHeightPx.max,
    ),
    logoGapPx: clamp(
      raw?.mobile?.logoGapPx ?? trustedBrandsConfig.mobile.logoGapPx,
      b.mobile.logoGapPx.min,
      b.mobile.logoGapPx.max,
    ),
    paddingTopPx: clamp(
      raw?.mobile?.paddingTopPx ?? trustedBrandsConfig.mobile.paddingTopPx,
      b.mobile.paddingY.min,
      b.mobile.paddingY.max,
    ),
    paddingBottomPx: clamp(
      raw?.mobile?.paddingBottomPx ?? trustedBrandsConfig.mobile.paddingBottomPx,
      b.mobile.paddingY.min,
      b.mobile.paddingY.max,
    ),
    paddingXPx: clamp(
      raw?.mobile?.paddingXPx ?? trustedBrandsConfig.mobile.paddingXPx,
      b.mobile.paddingX.min,
      b.mobile.paddingX.max,
    ),
  }

  const animation = {
    ...trustedBrandsConfig.animation,
    ...raw?.animation,
    marqueeSpeedSec: clamp(
      raw?.animation?.marqueeSpeedSec ?? trustedBrandsConfig.animation.marqueeSpeedSec,
      b.marqueeSpeedSec.min,
      b.marqueeSpeedSec.max,
    ),
    hoverScale: clamp(
      raw?.animation?.hoverScale ?? trustedBrandsConfig.animation.hoverScale,
      b.hoverScale.min,
      b.hoverScale.max,
    ),
  }

  return {
    id: raw?.id ?? trustedBrandsConfig.id,
    type: 'trusted_brands',
    visible: raw?.visible ?? trustedBrandsConfig.visible,
    displayOrder: raw?.displayOrder ?? trustedBrandsConfig.displayOrder,
    content,
    design,
    desktop,
    mobile,
    animation,
  }
}

/* -------------------------------------------------------------------------- */
/* CMS Collection Helpers (Add, Edit, Delete, Duplicate, Reorder, Replace)    */
/* -------------------------------------------------------------------------- */

function reindex(items: TrustedBrandLogoItem[]): TrustedBrandLogoItem[] {
  return items.map((item, idx) => ({ ...item, displayOrder: idx }))
}

export function addTrustedBrandLogo(
  logos: TrustedBrandLogoItem[],
  payload: Omit<TrustedBrandLogoItem, 'id' | 'displayOrder'>,
): TrustedBrandLogoItem[] {
  const next: TrustedBrandLogoItem = {
    ...payload,
    id: `brand-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    displayOrder: logos.length,
    websiteUrl: sanitizeSafeUrl(payload.websiteUrl),
  }
  return reindex([...logos, next])
}

export function updateTrustedBrandLogo(
  logos: TrustedBrandLogoItem[],
  id: string,
  patch: Partial<Omit<TrustedBrandLogoItem, 'id'>>,
): TrustedBrandLogoItem[] {
  return reindex(
    logos.map((item) =>
      item.id === id
        ? {
            ...item,
            ...patch,
            websiteUrl:
              patch.websiteUrl !== undefined
                ? sanitizeSafeUrl(patch.websiteUrl)
                : item.websiteUrl,
          }
        : item,
    ),
  )
}

export function deleteTrustedBrandLogo(
  logos: TrustedBrandLogoItem[],
  id: string,
): TrustedBrandLogoItem[] {
  return reindex(logos.filter((item) => item.id !== id))
}

export function duplicateTrustedBrandLogo(
  logos: TrustedBrandLogoItem[],
  id: string,
): TrustedBrandLogoItem[] {
  const index = logos.findIndex((item) => item.id === id)
  if (index === -1) return logos
  const source = logos[index]
  const copy: TrustedBrandLogoItem = {
    ...source,
    id: `${source.id}-copy-${Math.random().toString(36).slice(2, 6)}`,
    brandName: `${source.brandName} Copy`,
  }
  const updated = [...logos.slice(0, index + 1), copy, ...logos.slice(index + 1)]
  return reindex(updated)
}

export function reorderTrustedBrandLogos(
  logos: TrustedBrandLogoItem[],
  fromIndex: number,
  toIndex: number,
): TrustedBrandLogoItem[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= logos.length ||
    toIndex >= logos.length
  ) {
    return logos
  }
  const next = [...logos]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return reindex(next)
}

export function replaceTrustedBrandLogoMedia(
  logos: TrustedBrandLogoItem[],
  id: string,
  media: MediaRef,
  altText?: string,
): TrustedBrandLogoItem[] {
  return updateTrustedBrandLogo(logos, id, {
    image: media,
    altText: altText ?? media.alt,
    isPlaceholder: false,
  })
}

export function toggleTrustedBrandLogoVisibility(
  logos: TrustedBrandLogoItem[],
  id: string,
): TrustedBrandLogoItem[] {
  return logos.map((item) => (item.id === id ? { ...item, visible: !item.visible } : item))
}
