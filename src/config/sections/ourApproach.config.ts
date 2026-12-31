import { defaultApproachSteps } from '../../data/ourApproach'
import { resolveSafeColor } from './trustedBrands.config'
import {
  CMS_CONSTRAINTS,
  type ApproachStep,
  type OurApproachSectionConfig,
} from '../../types/cms'

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

export const ourApproachConfig: OurApproachSectionConfig = {
  id: 'process',
  type: 'about_approach',
  visible: true,
  displayOrder: 5,
  content: {
    eyebrow: 'HOW WE WORK',
    introHeading: 'Good ideas. Great execution.',
    backgroundHeading: 'APPROACH',
    description: '',
    steps: defaultApproachSteps,
  },
  design: {
    visible: true,
    backgroundColor: { kind: 'hex', value: '#F4F6FF' },
    gradientPreset: 'none',
    headingColor: { kind: 'token', token: 'deep' },
    bodyColor: { kind: 'hex', value: '#384374' },
    accentColor: { kind: 'token', token: 'electric' },
    buttonBgColor: { kind: 'token', token: 'electric' },
    buttonTextColor: { kind: 'token', token: 'white' },
    borderColor: { kind: 'hex', value: '#0232F824' },
    headingWeight: 700,
    bodyWeight: 500,
    textAlign: 'center',
    maxWidth: 'studio',
    cardSpacingPx: 14,
    borderRadiusPx: 16,
    imageAspectRatio: '1/1',
    columnCount: 5,
    backgroundHeadingColor: { kind: 'token', token: 'electric' },
    backgroundHeadingOpacity: 0.08,
    showGeometricAccents: true,
    artworkSizePx: 40,
    showProgressIndicator: false,
  },
  desktop: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 15,
    paddingX: 0,
    paddingTop: 40,
    paddingBottom: 40,
    columns: 2,
    imagePosition: 'top',
    imageAspectRatio: '1/1',
    contentAlign: 'center',
    cardWidth: 'regular',
    carouselSpacingPx: 14,
    animationIntensity: 'standard',
    backgroundHeadingSizePx: 224,
    cardWidthPx: 276,
    cardMinHeightPx: 176,
    cardPaddingPx: 20,
    maxRotationDeg: 6,
    layerSpacingPx: 14,
  },
  mobile: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 14,
    paddingX: 18,
    paddingTop: 32,
    paddingBottom: 32,
    columns: 1,
    imagePosition: 'top',
    imageAspectRatio: '1/1',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 10,
    animationIntensity: 'subtle',
    backgroundHeadingSizePx: 68,
    cardWidthPct: 100,
    cardMinHeightPx: 96,
    cardGapPx: 10,
    cardTitleSizePx: 19,
    cardDescSizePx: 13,
    cardPaddingPx: 14,
    cardBorderRadiusPx: 14,
    artworkSizePx: 28,
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    entrancePreset: 'mask-reveal',
    durationSec: 0.6,
    delaySec: 0,
    staggerSec: 0.18,
    parallaxIntensity: 6,
    scrollIntensity: 1,
    marqueeSpeedSec: 28,
    marqueeDirection: 'left',
    carouselAutoplay: false,
    carouselIntervalMs: 5000,
    hoverEffect: 'lift',
    enableScrollAnimation: true,
    enableDesktopPin: true,
    scrollDurationPerCardVh: 22,
    scrubIntensity: 1,
    cardRotationIntensity: 1,
    cardScaleIntensity: 1,
    animateBackgroundHeading: true,
    animateGeometricAccents: true,
  },
}

export function sanitizeOurApproachConfig(
  raw?: Partial<OurApproachSectionConfig>,
): OurApproachSectionConfig {
  const a = CMS_CONSTRAINTS.approach
  const c = CMS_CONSTRAINTS

  const steps = (raw?.content?.steps ?? ourApproachConfig.content.steps).map((step, idx) => ({
    ...step,
    displayOrder: Number.isFinite(step.displayOrder) ? step.displayOrder : idx,
    animationIntensity: clamp(step.animationIntensity ?? 1, 0.2, 1.5),
  }))

  const content = {
    ...ourApproachConfig.content,
    ...raw?.content,
    steps,
  }

  const design = {
    ...ourApproachConfig.design,
    ...raw?.design,
    borderRadiusPx: clamp(
      raw?.design?.borderRadiusPx ?? ourApproachConfig.design.borderRadiusPx,
      c.borderRadiusPx.min,
      c.borderRadiusPx.max,
    ),
    backgroundHeadingOpacity: clamp(
      raw?.design?.backgroundHeadingOpacity ?? ourApproachConfig.design.backgroundHeadingOpacity,
      0.06,
      0.6,
    ),
    artworkSizePx: clamp(
      raw?.design?.artworkSizePx ?? ourApproachConfig.design.artworkSizePx,
      28,
      96,
    ),
  }

  const desktop = {
    ...ourApproachConfig.desktop,
    ...raw?.desktop,
    backgroundHeadingSizePx: clamp(
      raw?.desktop?.backgroundHeadingSizePx ?? ourApproachConfig.desktop.backgroundHeadingSizePx,
      a.desktop.bgHeadingSizePx.min,
      a.desktop.bgHeadingSizePx.max,
    ),
    cardWidthPx: clamp(
      raw?.desktop?.cardWidthPx ?? ourApproachConfig.desktop.cardWidthPx,
      a.desktop.cardWidthPx.min,
      a.desktop.cardWidthPx.max,
    ),
    cardMinHeightPx: clamp(
      raw?.desktop?.cardMinHeightPx ?? ourApproachConfig.desktop.cardMinHeightPx,
      a.desktop.cardMinHeightPx.min,
      a.desktop.cardMinHeightPx.max,
    ),
    cardPaddingPx: clamp(
      raw?.desktop?.cardPaddingPx ?? ourApproachConfig.desktop.cardPaddingPx,
      a.desktop.cardPaddingPx.min,
      a.desktop.cardPaddingPx.max,
    ),
    maxRotationDeg: clamp(
      raw?.desktop?.maxRotationDeg ?? ourApproachConfig.desktop.maxRotationDeg,
      a.desktop.maxRotationDeg.min,
      a.desktop.maxRotationDeg.max,
    ),
    paddingTop: clamp(
      raw?.desktop?.paddingTop ?? ourApproachConfig.desktop.paddingTop,
      a.desktop.paddingY.min,
      a.desktop.paddingY.max,
    ),
    paddingBottom: clamp(
      raw?.desktop?.paddingBottom ?? ourApproachConfig.desktop.paddingBottom,
      a.desktop.paddingY.min,
      a.desktop.paddingY.max,
    ),
  }

  const mobile = {
    ...ourApproachConfig.mobile,
    ...raw?.mobile,
    backgroundHeadingSizePx: clamp(
      raw?.mobile?.backgroundHeadingSizePx ?? ourApproachConfig.mobile.backgroundHeadingSizePx,
      a.mobile.bgHeadingSizePx.min,
      a.mobile.bgHeadingSizePx.max,
    ),
    cardWidthPct: clamp(
      raw?.mobile?.cardWidthPct ?? ourApproachConfig.mobile.cardWidthPct,
      a.mobile.cardWidthPct.min,
      a.mobile.cardWidthPct.max,
    ),
    cardMinHeightPx: clamp(
      raw?.mobile?.cardMinHeightPx ?? ourApproachConfig.mobile.cardMinHeightPx,
      a.mobile.cardMinHeightPx.min,
      a.mobile.cardMinHeightPx.max,
    ),
    cardGapPx: clamp(
      raw?.mobile?.cardGapPx ?? ourApproachConfig.mobile.cardGapPx,
      a.mobile.cardGapPx.min,
      a.mobile.cardGapPx.max,
    ),
    cardTitleSizePx: clamp(
      raw?.mobile?.cardTitleSizePx ?? ourApproachConfig.mobile.cardTitleSizePx,
      a.mobile.cardTitleSizePx.min,
      a.mobile.cardTitleSizePx.max,
    ),
    cardDescSizePx: clamp(
      raw?.mobile?.cardDescSizePx ?? ourApproachConfig.mobile.cardDescSizePx,
      a.mobile.cardDescSizePx.min,
      a.mobile.cardDescSizePx.max,
    ),
    paddingTop: clamp(
      raw?.mobile?.paddingTop ?? ourApproachConfig.mobile.paddingTop,
      a.mobile.paddingY.min,
      a.mobile.paddingY.max,
    ),
    paddingBottom: clamp(
      raw?.mobile?.paddingBottom ?? ourApproachConfig.mobile.paddingBottom,
      a.mobile.paddingY.min,
      a.mobile.paddingY.max,
    ),
  }

  const animation = {
    ...ourApproachConfig.animation,
    ...raw?.animation,
    scrubIntensity: clamp(
      raw?.animation?.scrubIntensity ?? ourApproachConfig.animation.scrubIntensity,
      a.scrubIntensity.min,
      a.scrubIntensity.max,
    ),
    scrollDurationPerCardVh: clamp(
      raw?.animation?.scrollDurationPerCardVh ??
        ourApproachConfig.animation.scrollDurationPerCardVh,
      a.scrollDurationPerCardVh.min,
      a.scrollDurationPerCardVh.max,
    ),
    parallaxIntensity: clamp(
      raw?.animation?.parallaxIntensity ?? ourApproachConfig.animation.parallaxIntensity,
      c.animation.parallaxIntensity.min,
      c.animation.parallaxIntensity.max,
    ),
  }

  return {
    id: raw?.id ?? ourApproachConfig.id,
    type: 'about_approach',
    visible: raw?.visible ?? ourApproachConfig.visible,
    displayOrder: raw?.displayOrder ?? ourApproachConfig.displayOrder,
    content,
    design,
    desktop,
    mobile,
    animation,
  }
}

export function resolveApproachCardColors(step: ApproachStep) {
  return {
    bg: resolveSafeColor(step.backgroundColor, '#F0E3F5'),
    fg: resolveSafeColor(step.textColor, '#08080C'),
  }
}

/* -------------------------------------------------------------------------- */
/* CMS Collection Mutators — Process Cards                                    */
/* -------------------------------------------------------------------------- */

function reindexSteps(items: ApproachStep[]): ApproachStep[] {
  return items.map((item, idx) => ({ ...item, displayOrder: idx }))
}

export function addApproachStep(
  steps: ApproachStep[],
  payload: Omit<ApproachStep, 'id' | 'displayOrder'>,
): ApproachStep[] {
  const next: ApproachStep = {
    ...payload,
    id: `approach-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    displayOrder: steps.length,
  }
  return reindexSteps([...steps, next])
}

export function updateApproachStep(
  steps: ApproachStep[],
  id: string,
  patch: Partial<Omit<ApproachStep, 'id'>>,
): ApproachStep[] {
  return reindexSteps(steps.map((s) => (s.id === id ? { ...s, ...patch } : s)))
}

export function deleteApproachStep(steps: ApproachStep[], id: string): ApproachStep[] {
  return reindexSteps(steps.filter((s) => s.id !== id))
}

export function duplicateApproachStep(steps: ApproachStep[], id: string): ApproachStep[] {
  const index = steps.findIndex((s) => s.id === id)
  if (index === -1) return steps
  const source = steps[index]
  const copy: ApproachStep = {
    ...source,
    id: `${source.id}-copy-${Math.random().toString(36).slice(2, 6)}`,
    title: `${source.title} (Copy)`,
  }
  return reindexSteps([...steps.slice(0, index + 1), copy, ...steps.slice(index + 1)])
}

export function reorderApproachSteps(
  steps: ApproachStep[],
  fromIndex: number,
  toIndex: number,
): ApproachStep[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= steps.length ||
    toIndex >= steps.length
  ) {
    return steps
  }
  const next = [...steps]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return reindexSteps(next)
}

export function toggleApproachStepVisibility(steps: ApproachStep[], id: string): ApproachStep[] {
  return steps.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s))
}
