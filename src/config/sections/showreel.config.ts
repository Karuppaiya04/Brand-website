import {
  defaultShowreelDesktopPoster,
  defaultShowreelMobilePoster,
  defaultShowreelMontageItems,
  defaultShowreelPreviewVideo,
} from '../../data/showreel'
import { resolveSafeColor, sanitizeSafeUrl } from './trustedBrands.config'
import {
  CMS_CONSTRAINTS,
  type ShowreelMontageItem,
  type ShowreelSectionConfig,
  type ShowreelVideoProvider,
} from '../../types/cms'

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

export const showreelConfig: ShowreelSectionConfig = {
  id: 'showreel',
  type: 'showreel',
  visible: true,
  displayOrder: 6,
  content: {
    showHeading: true,
    showDescription: false,
    showVideo: true,
    headingLine1: 'Studio',
    headingHighlight: 'showreel.',
    description:
      'Branding, shoots, edits, posters and social feeds — cut into one fast studio reel.',
    playButtonLabel: 'PLAY SHOWREEL',
    desktopPoster: defaultShowreelDesktopPoster,
    mobilePoster: defaultShowreelMobilePoster,
    desktopPreviewVideo: defaultShowreelPreviewVideo,
    mobilePreviewVideo: defaultShowreelPreviewVideo,
    fullShowreelUrl: defaultShowreelPreviewVideo.url,
    videoProvider: 'mp4',
    videoTitle: 'ICS — Studio reel',
    videoDescription:
      'A quick look at our recent branding, product shoots, video edits, design and social work.',
    videoDurationLabel: null,
    captionsUrl: null,
    captionsLabel: 'English captions',
    montageMode: true,
    montageItems: defaultShowreelMontageItems,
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
    cardSpacingPx: 16,
    borderRadiusPx: 14,
    imageAspectRatio: '16/9',
    columnCount: 4,
    highlightColor: { kind: 'hex', value: '#DCE4FF' },
    descriptionColor: { kind: 'token', token: 'lavender' },
    playButtonBgColor: { kind: 'token', token: 'electric' },
    playIconColor: { kind: 'token', token: 'white' },
    overlayColor: { kind: 'token', token: 'deep' },
    overlayOpacity: 0.18,
    showGeometricAccents: false,
    accentVisibility: {
      triangle: false,
      circle: false,
      semicircle: false,
      square: false,
    },
  },
  desktop: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 16,
    paddingX: 0,
    paddingTop: 44,
    paddingBottom: 44,
    columns: 4,
    imagePosition: 'background',
    imageAspectRatio: '16/9',
    contentAlign: 'left',
    cardWidth: 'regular',
    carouselSpacingPx: 16,
    animationIntensity: 'standard',
    headingSizePx: 46,
    headingLineHeight: 1.02,
    headingLetterSpacingEm: -0.04,
    headingGapPx: 20,
    initialWidthPct: 80,
    expandedWidthPct: 100,
    aspectRatio: '16/9',
    borderRadiusPx: 14,
    playButtonSizePx: 48,
    mediaObjectPosition: '50% 50%',
  },
  mobile: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 14,
    paddingX: 18,
    paddingTop: 32,
    paddingBottom: 32,
    columns: 1,
    imagePosition: 'background',
    imageAspectRatio: '16/9',
    contentAlign: 'left',
    cardWidth: 'regular',
    carouselSpacingPx: 12,
    animationIntensity: 'subtle',
    headingSizePx: 30,
    headingLineHeight: 1.06,
    descSizePx: 14,
    headingGapPx: 16,
    aspectRatio: '16/9',
    borderRadiusPx: 12,
    playButtonSizePx: 44,
    mediaObjectPosition: '50% 50%',
    previewVisible: true,
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    entrancePreset: 'mask-reveal',
    durationSec: 0.8,
    delaySec: 0,
    staggerSec: 0.1,
    parallaxIntensity: 8,
    scrollIntensity: 1,
    marqueeSpeedSec: 28,
    marqueeDirection: 'left',
    carouselAutoplay: false,
    carouselIntervalMs: 5000,
    hoverEffect: 'magnetic',
    enableHeadingAnimation: true,
    enableVideoExpansion: true,
    entranceDurationSec: 0.8,
    scrollDistanceVh: 55,
    scrubIntensity: 1,
    initialMediaScale: 1.1,
    finalMediaScale: 1,
    enableMagneticPlay: true,
    magneticIntensityPx: 16,
    enableGeometricAnimation: true,
    enablePreviewAutoplay: true,
    montageTransitionMs: 650,
    modalTransitionMs: 280,
  },
}

export interface ResolvedShowreelMedia {
  kind: 'video' | 'iframe' | 'none'
  src: string | null
  provider: ShowreelVideoProvider
}

export function resolveShowreelPlaybackSource(
  url: string | null | undefined,
  provider: ShowreelVideoProvider,
): ResolvedShowreelMedia {
  const safeUrl = sanitizeSafeUrl(url)
  if (!safeUrl || provider === 'none') {
    return { kind: 'none', src: null, provider: 'none' }
  }

  if (provider === 'youtube') {
    try {
      const u = new URL(safeUrl, window.location.origin)
      let videoId = ''
      if (u.hostname.includes('youtu.be')) {
        videoId = u.pathname.replace(/^\//, '').split('/')[0] ?? ''
      } else if (u.pathname.startsWith('/embed/')) {
        videoId = u.pathname.split('/')[2] ?? ''
      } else {
        videoId = u.searchParams.get('v') ?? ''
      }
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          kind: 'iframe',
          src: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`,
          provider: 'youtube',
        }
      }
    } catch {
      return { kind: 'none', src: null, provider: 'none' }
    }
    return { kind: 'none', src: null, provider: 'none' }
  }

  if (provider === 'vimeo') {
    try {
      const u = new URL(safeUrl, window.location.origin)
      const match = u.pathname.match(/\/(\d{4,14})/)
      if (match?.[1]) {
        return {
          kind: 'iframe',
          src: `https://player.vimeo.com/video/${match[1]}?autoplay=1`,
          provider: 'vimeo',
        }
      }
    } catch {
      return { kind: 'none', src: null, provider: 'none' }
    }
    return { kind: 'none', src: null, provider: 'none' }
  }

  return { kind: 'video', src: safeUrl, provider }
}

export function sanitizeShowreelConfig(
  raw?: Partial<ShowreelSectionConfig>,
): ShowreelSectionConfig {
  const s = CMS_CONSTRAINTS.showreel

  const montageItems = (raw?.content?.montageItems ?? showreelConfig.content.montageItems).map(
    (item, idx) => ({
      ...item,
      displayOrder: Number.isFinite(item.displayOrder) ? item.displayOrder : idx,
      durationMs: clamp(item.durationMs, s.montageDurationMs.min, s.montageDurationMs.max),
    }),
  )

  const content = {
    ...showreelConfig.content,
    ...raw?.content,
    fullShowreelUrl: sanitizeSafeUrl(
      raw?.content?.fullShowreelUrl !== undefined
        ? raw.content.fullShowreelUrl
        : showreelConfig.content.fullShowreelUrl,
    ),
    captionsUrl: sanitizeSafeUrl(raw?.content?.captionsUrl),
    montageItems,
  }

  const design = {
    ...showreelConfig.design,
    ...raw?.design,
    overlayOpacity: clamp(
      raw?.design?.overlayOpacity ?? showreelConfig.design.overlayOpacity,
      s.overlayOpacity.min,
      s.overlayOpacity.max,
    ),
    accentVisibility: {
      ...showreelConfig.design.accentVisibility,
      ...raw?.design?.accentVisibility,
    },
  }

  const desktop = {
    ...showreelConfig.desktop,
    ...raw?.desktop,
    headingSizePx: clamp(
      raw?.desktop?.headingSizePx ?? showreelConfig.desktop.headingSizePx,
      s.desktop.headingSizePx.min,
      s.desktop.headingSizePx.max,
    ),
    paddingTop: clamp(
      raw?.desktop?.paddingTop ?? showreelConfig.desktop.paddingTop,
      s.desktop.paddingY.min,
      s.desktop.paddingY.max,
    ),
    paddingBottom: clamp(
      raw?.desktop?.paddingBottom ?? showreelConfig.desktop.paddingBottom,
      s.desktop.paddingY.min,
      s.desktop.paddingY.max,
    ),
    paddingX: clamp(
      raw?.desktop?.paddingX ?? showreelConfig.desktop.paddingX,
      s.desktop.paddingX.min,
      s.desktop.paddingX.max,
    ),
    headingGapPx: clamp(
      raw?.desktop?.headingGapPx ?? showreelConfig.desktop.headingGapPx,
      s.desktop.headingGapPx.min,
      s.desktop.headingGapPx.max,
    ),
    initialWidthPct: clamp(
      raw?.desktop?.initialWidthPct ?? showreelConfig.desktop.initialWidthPct,
      s.desktop.initialWidthPct.min,
      s.desktop.initialWidthPct.max,
    ),
    expandedWidthPct: clamp(
      raw?.desktop?.expandedWidthPct ?? showreelConfig.desktop.expandedWidthPct,
      s.desktop.expandedWidthPct.min,
      s.desktop.expandedWidthPct.max,
    ),
    borderRadiusPx: clamp(
      raw?.desktop?.borderRadiusPx ?? showreelConfig.desktop.borderRadiusPx,
      s.desktop.borderRadiusPx.min,
      s.desktop.borderRadiusPx.max,
    ),
    playButtonSizePx: clamp(
      raw?.desktop?.playButtonSizePx ?? showreelConfig.desktop.playButtonSizePx,
      s.desktop.playButtonSizePx.min,
      s.desktop.playButtonSizePx.max,
    ),
  }

  const mobile = {
    ...showreelConfig.mobile,
    ...raw?.mobile,
    headingSizePx: clamp(
      raw?.mobile?.headingSizePx ?? showreelConfig.mobile.headingSizePx,
      s.mobile.headingSizePx.min,
      s.mobile.headingSizePx.max,
    ),
    descSizePx: clamp(
      raw?.mobile?.descSizePx ?? showreelConfig.mobile.descSizePx,
      s.mobile.descSizePx.min,
      s.mobile.descSizePx.max,
    ),
    paddingTop: clamp(
      raw?.mobile?.paddingTop ?? showreelConfig.mobile.paddingTop,
      s.mobile.paddingY.min,
      s.mobile.paddingY.max,
    ),
    paddingBottom: clamp(
      raw?.mobile?.paddingBottom ?? showreelConfig.mobile.paddingBottom,
      s.mobile.paddingY.min,
      s.mobile.paddingY.max,
    ),
    paddingX: clamp(
      raw?.mobile?.paddingX ?? showreelConfig.mobile.paddingX,
      s.mobile.paddingX.min,
      s.mobile.paddingX.max,
    ),
    headingGapPx: clamp(
      raw?.mobile?.headingGapPx ?? showreelConfig.mobile.headingGapPx,
      s.mobile.headingGapPx.min,
      s.mobile.headingGapPx.max,
    ),
    borderRadiusPx: clamp(
      raw?.mobile?.borderRadiusPx ?? showreelConfig.mobile.borderRadiusPx,
      s.mobile.borderRadiusPx.min,
      s.mobile.borderRadiusPx.max,
    ),
    playButtonSizePx: clamp(
      raw?.mobile?.playButtonSizePx ?? showreelConfig.mobile.playButtonSizePx,
      s.mobile.playButtonSizePx.min,
      s.mobile.playButtonSizePx.max,
    ),
  }

  const animation = {
    ...showreelConfig.animation,
    ...raw?.animation,
    scrubIntensity: clamp(
      raw?.animation?.scrubIntensity ?? showreelConfig.animation.scrubIntensity,
      s.scrubIntensity.min,
      s.scrubIntensity.max,
    ),
    initialMediaScale: clamp(
      raw?.animation?.initialMediaScale ?? showreelConfig.animation.initialMediaScale,
      s.videoScale.min,
      s.videoScale.max,
    ),
    finalMediaScale: clamp(
      raw?.animation?.finalMediaScale ?? showreelConfig.animation.finalMediaScale,
      s.videoScale.min,
      s.videoScale.max,
    ),
    magneticIntensityPx: clamp(
      raw?.animation?.magneticIntensityPx ?? showreelConfig.animation.magneticIntensityPx,
      s.magneticIntensity.min,
      s.magneticIntensity.max,
    ),
    modalTransitionMs: clamp(
      raw?.animation?.modalTransitionMs ?? showreelConfig.animation.modalTransitionMs,
      s.modalDurationMs.min,
      s.modalDurationMs.max,
    ),
  }

  return {
    id: raw?.id ?? showreelConfig.id,
    type: 'showreel',
    visible: raw?.visible ?? showreelConfig.visible,
    displayOrder: raw?.displayOrder ?? showreelConfig.displayOrder,
    content,
    design,
    desktop,
    mobile,
    animation,
  }
}

export function resolveShowreelColors(design: ShowreelSectionConfig['design']) {
  return {
    bg: resolveSafeColor(design.backgroundColor, '#08080C'),
    heading: resolveSafeColor(design.headingColor, '#FFFFFF'),
    highlight: resolveSafeColor(design.highlightColor, '#DAFF55'),
    desc: resolveSafeColor(design.descriptionColor, '#B5B5C2'),
    playBg: resolveSafeColor(design.playButtonBgColor, '#DAFF55'),
    playIcon: resolveSafeColor(design.playIconColor, '#08080C'),
    overlay: resolveSafeColor(design.overlayColor, '#08080C'),
  }
}

/* -------------------------------------------------------------------------- */
/* CMS Mutators — Montage Assets                                              */
/* -------------------------------------------------------------------------- */

function reindexMontage(items: ShowreelMontageItem[]): ShowreelMontageItem[] {
  return items.map((item, idx) => ({ ...item, displayOrder: idx }))
}

export function addMontageItem(
  items: ShowreelMontageItem[],
  payload: Omit<ShowreelMontageItem, 'id' | 'displayOrder'>,
): ShowreelMontageItem[] {
  const next: ShowreelMontageItem = {
    ...payload,
    id: `montage-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    displayOrder: items.length,
  }
  return reindexMontage([...items, next])
}

export function updateMontageItem(
  items: ShowreelMontageItem[],
  id: string,
  patch: Partial<Omit<ShowreelMontageItem, 'id'>>,
): ShowreelMontageItem[] {
  return reindexMontage(items.map((item) => (item.id === id ? { ...item, ...patch } : item)))
}

export function deleteMontageItem(items: ShowreelMontageItem[], id: string): ShowreelMontageItem[] {
  return reindexMontage(items.filter((item) => item.id !== id))
}

export function duplicateMontageItem(
  items: ShowreelMontageItem[],
  id: string,
): ShowreelMontageItem[] {
  const idx = items.findIndex((i) => i.id === id)
  if (idx === -1) return items
  const source = items[idx]
  const copy: ShowreelMontageItem = {
    ...source,
    id: `${source.id}-copy-${Math.random().toString(36).slice(2, 6)}`,
    title: `${source.title} (Copy)`,
  }
  return reindexMontage([...items.slice(0, idx + 1), copy, ...items.slice(idx + 1)])
}

export function reorderMontageItems(
  items: ShowreelMontageItem[],
  fromIndex: number,
  toIndex: number,
): ShowreelMontageItem[] {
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
  return reindexMontage(next)
}

export function toggleMontageItemVisibility(
  items: ShowreelMontageItem[],
  id: string,
): ShowreelMontageItem[] {
  return items.map((item) => (item.id === id ? { ...item, visible: !item.visible } : item))
}
