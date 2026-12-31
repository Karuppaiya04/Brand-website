import { defaultServicesList } from '../../data/services'
import { resolveSafeColor, sanitizeSafeUrl } from './trustedBrands.config'
import {
  CMS_CONSTRAINTS,
  type ServiceCapabilityItem,
  type ServiceCardConfig,
  type ServicesSectionConfig,
} from '../../types/cms'

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

export const servicesConfig: ServicesSectionConfig = {
  id: 'services',
  type: 'services',
  visible: true,
  displayOrder: 3,
  content: {
    eyebrow: 'OUR EXPERTISE',
    showSparkleIcon: false,
    headingLine1: 'What we do.',
    headingLine2Prefix: '',
    headingLine2Highlight: 'How we create.',
    description: '',
    sourceMode: 'inline',
    selectedServiceIds: [],
    services: defaultServicesList,
  },
  design: {
    visible: true,
    backgroundColor: { kind: 'token', token: 'deep' },
    gradientPreset: 'brand',
    headingColor: { kind: 'token', token: 'white' },
    bodyColor: { kind: 'token', token: 'lavender' },
    accentColor: { kind: 'hex', value: '#DCE4FF' },
    buttonBgColor: { kind: 'token', token: 'electric' },
    buttonTextColor: { kind: 'token', token: 'white' },
    borderColor: { kind: 'hex', value: '#FFFFFF28' },
    headingWeight: 700,
    bodyWeight: 500,
    textAlign: 'left',
    maxWidth: 'studio',
    cardSpacingPx: 20,
    borderRadiusPx: 16,
    imageAspectRatio: '1/1',
    columnCount: 3,
  },
  desktop: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 15,
    paddingX: 0,
    paddingTop: 40,
    paddingBottom: 40,
    columns: 3,
    imagePosition: 'bottom',
    imageAspectRatio: '1/1',
    contentAlign: 'left',
    cardWidth: 'regular',
    carouselSpacingPx: 16,
    animationIntensity: 'standard',
    headingSizePx: 48,
    cardWidthPx: 356,
    cardHeightPx: 304,
    cardPaddingPx: 22,
    cardGapPx: 16,
    visibleCardCount: 3,
    artworkSizePx: 118,
  },
  mobile: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 14,
    paddingX: 18,
    paddingTop: 28,
    paddingBottom: 28,
    columns: 1,
    imagePosition: 'bottom',
    imageAspectRatio: '1/1',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 12,
    animationIntensity: 'subtle',
    headingSizePx: 30,
    cardWidthPct: 84,
    cardHeightPx: 268,
    cardPaddingPx: 18,
    cardGapPx: 12,
    artworkSizePx: 92,
    showNavigation: true,
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    entrancePreset: 'stagger-lines',
    durationSec: 0.95,
    delaySec: 0,
    staggerSec: 0.08,
    parallaxIntensity: 10,
    scrollIntensity: 1,
    marqueeSpeedSec: 28,
    marqueeDirection: 'left',
    carouselAutoplay: false,
    carouselIntervalMs: 5500,
    hoverEffect: 'lift',
    enableEntrance: true,
    enableHover: true,
    hoverDurationMs: 500,
    artworkRotationDeg: -6,
    artworkScale: 1.1,
    enablePointerTracking: true,
    enableDragScroll: true,
    carouselTransitionMs: 420,
  },
}

export function sanitizeServicesConfig(
  raw?: Partial<ServicesSectionConfig>,
): ServicesSectionConfig {
  const c = CMS_CONSTRAINTS
  const s = CMS_CONSTRAINTS.services

  const services = (raw?.content?.services ?? servicesConfig.content.services).map((svc, idx) => ({
    ...svc,
    displayOrder: Number.isFinite(svc.displayOrder) ? svc.displayOrder : idx,
    ctaHref: sanitizeSafeUrl(svc.ctaHref),
    artworkAlt: svc.artworkAlt?.trim() || svc.artwork.alt || `${svc.title} 3D artwork`,
    capabilities: (svc.capabilities ?? [])
      .map((cap, cIdx) => ({
        ...cap,
        order: Number.isFinite(cap.order) ? cap.order : cIdx,
      }))
      .sort((a, b) => a.order - b.order),
  }))

  const content = {
    ...servicesConfig.content,
    ...raw?.content,
    services,
  }

  const design = {
    ...servicesConfig.design,
    ...raw?.design,
    borderRadiusPx: clamp(
      raw?.design?.borderRadiusPx ?? servicesConfig.design.borderRadiusPx,
      c.borderRadiusPx.min,
      c.borderRadiusPx.max,
    ),
  }

  const desktop = {
    ...servicesConfig.desktop,
    ...raw?.desktop,
    headingSizePx: clamp(
      raw?.desktop?.headingSizePx ?? servicesConfig.desktop.headingSizePx,
      s.desktop.headingSizePx.min,
      s.desktop.headingSizePx.max,
    ),
    cardWidthPx: clamp(
      raw?.desktop?.cardWidthPx ?? servicesConfig.desktop.cardWidthPx,
      s.desktop.cardWidthPx.min,
      s.desktop.cardWidthPx.max,
    ),
    cardHeightPx: clamp(
      raw?.desktop?.cardHeightPx ?? servicesConfig.desktop.cardHeightPx,
      s.desktop.cardHeightPx.min,
      s.desktop.cardHeightPx.max,
    ),
    cardPaddingPx: clamp(
      raw?.desktop?.cardPaddingPx ?? servicesConfig.desktop.cardPaddingPx,
      s.desktop.cardPaddingPx.min,
      s.desktop.cardPaddingPx.max,
    ),
    cardGapPx: clamp(
      raw?.desktop?.cardGapPx ?? servicesConfig.desktop.cardGapPx,
      s.desktop.cardGapPx.min,
      s.desktop.cardGapPx.max,
    ),
    artworkSizePx: clamp(
      raw?.desktop?.artworkSizePx ?? servicesConfig.desktop.artworkSizePx,
      s.desktop.artworkSizePx.min,
      s.desktop.artworkSizePx.max,
    ),
    paddingTop: clamp(
      raw?.desktop?.paddingTop ?? servicesConfig.desktop.paddingTop,
      s.desktop.paddingY.min,
      s.desktop.paddingY.max,
    ),
    paddingBottom: clamp(
      raw?.desktop?.paddingBottom ?? servicesConfig.desktop.paddingBottom,
      s.desktop.paddingY.min,
      s.desktop.paddingY.max,
    ),
  }

  const mobile = {
    ...servicesConfig.mobile,
    ...raw?.mobile,
    headingSizePx: clamp(
      raw?.mobile?.headingSizePx ?? servicesConfig.mobile.headingSizePx,
      s.mobile.headingSizePx.min,
      s.mobile.headingSizePx.max,
    ),
    cardWidthPct: clamp(
      raw?.mobile?.cardWidthPct ?? servicesConfig.mobile.cardWidthPct,
      s.mobile.cardWidthPct.min,
      s.mobile.cardWidthPct.max,
    ),
    cardHeightPx: clamp(
      raw?.mobile?.cardHeightPx ?? servicesConfig.mobile.cardHeightPx,
      s.mobile.cardHeightPx.min,
      s.mobile.cardHeightPx.max,
    ),
    cardPaddingPx: clamp(
      raw?.mobile?.cardPaddingPx ?? servicesConfig.mobile.cardPaddingPx,
      s.mobile.cardPaddingPx.min,
      s.mobile.cardPaddingPx.max,
    ),
    cardGapPx: clamp(
      raw?.mobile?.cardGapPx ?? servicesConfig.mobile.cardGapPx,
      s.mobile.cardGapPx.min,
      s.mobile.cardGapPx.max,
    ),
    artworkSizePx: clamp(
      raw?.mobile?.artworkSizePx ?? servicesConfig.mobile.artworkSizePx,
      s.mobile.artworkSizePx.min,
      s.mobile.artworkSizePx.max,
    ),
    paddingTop: clamp(
      raw?.mobile?.paddingTop ?? servicesConfig.mobile.paddingTop,
      s.mobile.paddingY.min,
      s.mobile.paddingY.max,
    ),
    paddingBottom: clamp(
      raw?.mobile?.paddingBottom ?? servicesConfig.mobile.paddingBottom,
      s.mobile.paddingY.min,
      s.mobile.paddingY.max,
    ),
  }

  const animation = {
    ...servicesConfig.animation,
    ...raw?.animation,
    hoverDurationMs: clamp(
      raw?.animation?.hoverDurationMs ?? servicesConfig.animation.hoverDurationMs,
      s.hoverDurationMs.min,
      s.hoverDurationMs.max,
    ),
    artworkRotationDeg: clamp(
      raw?.animation?.artworkRotationDeg ?? servicesConfig.animation.artworkRotationDeg,
      s.artworkRotationDeg.min,
      s.artworkRotationDeg.max,
    ),
    artworkScale: clamp(
      raw?.animation?.artworkScale ?? servicesConfig.animation.artworkScale,
      s.artworkScale.min,
      s.artworkScale.max,
    ),
    staggerSec: clamp(
      raw?.animation?.staggerSec ?? servicesConfig.animation.staggerSec,
      c.animation.staggerSec.min,
      c.animation.staggerSec.max,
    ),
    parallaxIntensity: clamp(
      raw?.animation?.parallaxIntensity ?? servicesConfig.animation.parallaxIntensity,
      c.animation.parallaxIntensity.min,
      c.animation.parallaxIntensity.max,
    ),
    carouselIntervalMs: clamp(
      raw?.animation?.carouselIntervalMs ?? servicesConfig.animation.carouselIntervalMs,
      c.animation.carouselIntervalMs.min,
      c.animation.carouselIntervalMs.max,
    ),
  }

  return {
    id: raw?.id ?? servicesConfig.id,
    type: 'services',
    visible: raw?.visible ?? servicesConfig.visible,
    displayOrder: raw?.displayOrder ?? servicesConfig.displayOrder,
    content,
    design,
    desktop,
    mobile,
    animation,
  }
}

export function resolveServiceCardPalette(card: ServiceCardConfig) {
  return {
    bg: resolveSafeColor(card.defaultBgColor, card.defaultSurface === 'lavender' ? '#F0E3F5' : '#101018'),
    fg: resolveSafeColor(card.defaultTextColor, card.defaultSurface === 'lavender' ? '#08080C' : '#FFFFFF'),
    muted: resolveSafeColor(card.defaultMutedColor, card.defaultSurface === 'lavender' ? '#2B283C' : '#B5B5C2'),
    hoverBg: resolveSafeColor(card.hoverBgColor, '#DAFF55'),
    hoverFg: resolveSafeColor(card.hoverTextColor, '#08080C'),
  }
}

/* -------------------------------------------------------------------------- */
/* CMS Collection Mutators — Services & Capabilities                          */
/* -------------------------------------------------------------------------- */

function reindexServices(items: ServiceCardConfig[]): ServiceCardConfig[] {
  return items.map((item, idx) => ({ ...item, displayOrder: idx }))
}

export function addServiceItem(
  services: ServiceCardConfig[],
  payload: Omit<ServiceCardConfig, 'id' | 'displayOrder'>,
): ServiceCardConfig[] {
  const next: ServiceCardConfig = {
    ...payload,
    id: `service-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    displayOrder: services.length,
    ctaHref: sanitizeSafeUrl(payload.ctaHref),
  }
  return reindexServices([...services, next])
}

export function updateServiceItem(
  services: ServiceCardConfig[],
  id: string,
  patch: Partial<Omit<ServiceCardConfig, 'id'>>,
): ServiceCardConfig[] {
  return reindexServices(
    services.map((item) =>
      item.id === id
        ? {
            ...item,
            ...patch,
            ctaHref:
              patch.ctaHref !== undefined ? sanitizeSafeUrl(patch.ctaHref) : item.ctaHref,
          }
        : item,
    ),
  )
}

export function deleteServiceItem(
  services: ServiceCardConfig[],
  id: string,
): ServiceCardConfig[] {
  return reindexServices(services.filter((item) => item.id !== id))
}

export function duplicateServiceItem(
  services: ServiceCardConfig[],
  id: string,
): ServiceCardConfig[] {
  const index = services.findIndex((item) => item.id === id)
  if (index === -1) return services
  const source = services[index]
  const copy: ServiceCardConfig = {
    ...source,
    id: `${source.id}-copy-${Math.random().toString(36).slice(2, 6)}`,
    title: `${source.title} (Copy)`,
    slug: `${source.slug}-copy`,
    capabilities: source.capabilities.map((cap, idx) => ({
      ...cap,
      id: `${cap.id}-copy-${idx}`,
    })),
  }
  return reindexServices([...services.slice(0, index + 1), copy, ...services.slice(index + 1)])
}

export function reorderServiceItems(
  services: ServiceCardConfig[],
  fromIndex: number,
  toIndex: number,
): ServiceCardConfig[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= services.length ||
    toIndex >= services.length
  ) {
    return services
  }
  const next = [...services]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return reindexServices(next)
}

export function toggleServiceItemVisibility(
  services: ServiceCardConfig[],
  id: string,
): ServiceCardConfig[] {
  return services.map((item) => (item.id === id ? { ...item, visible: !item.visible } : item))
}

export function updateServiceCapabilities(
  services: ServiceCardConfig[],
  serviceId: string,
  capabilities: ServiceCapabilityItem[],
): ServiceCardConfig[] {
  return updateServiceItem(services, serviceId, {
    capabilities: capabilities.map((cap, idx) => ({ ...cap, order: idx })),
  })
}
