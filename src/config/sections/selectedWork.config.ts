import { defaultPortfolioCategories, defaultPortfolioProjects } from '../../data/selectedWork'
import { resolveSafeColor, sanitizeSafeUrl } from './trustedBrands.config'
import {
  CMS_CONSTRAINTS,
  type PortfolioCategoryItem,
  type PortfolioItemConfig,
  type SelectedWorkSectionConfig,
} from '../../types/cms'

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

export const selectedWorkConfig: SelectedWorkSectionConfig = {
  id: 'work',
  type: 'portfolio',
  visible: true,
  displayOrder: 2,
  content: {
    eyebrow: '',
    headingPrefix: 'Selected ',
    headingHighlight: 'work.',
    headingSuffix: '',
    description: '',
    ctaLabel: 'View all',
    ctaHref: '#work',
    layoutMode: 'carousel',
    sourceMode: 'inline',
    selectedProjectIds: [],
    enableCategoryFilter: true,
    categories: defaultPortfolioCategories,
    projects: defaultPortfolioProjects,
  },
  design: {
    visible: true,
    backgroundColor: { kind: 'token', token: 'white' },
    gradientPreset: 'none',
    headingColor: { kind: 'token', token: 'deep' },
    bodyColor: { kind: 'hex', value: '#384374' },
    accentColor: { kind: 'token', token: 'electric' },
    buttonBgColor: { kind: 'token', token: 'electric' },
    buttonTextColor: { kind: 'token', token: 'white' },
    borderColor: { kind: 'hex', value: '#0232F824' },
    headingWeight: 700,
    bodyWeight: 500,
    textAlign: 'left',
    maxWidth: 'studio',
    cardSpacingPx: 18,
    borderRadiusPx: 18,
    imageAspectRatio: '16/9',
    columnCount: 3,
  },
  desktop: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 16,
    paddingX: 0,
    paddingTop: 38,
    paddingBottom: 42,
    columns: 3,
    imagePosition: 'top',
    imageAspectRatio: '16/9',
    contentAlign: 'left',
    cardWidth: 'regular',
    carouselSpacingPx: 18,
    animationIntensity: 'standard',
  },
  mobile: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 14,
    paddingX: 0,
    paddingTop: 28,
    paddingBottom: 32,
    columns: 1,
    imagePosition: 'top',
    imageAspectRatio: '16/9',
    contentAlign: 'left',
    cardWidth: 'regular',
    carouselSpacingPx: 12,
    animationIntensity: 'subtle',
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    entrancePreset: 'mask-reveal',
    durationSec: 0.75,
    delaySec: 0,
    staggerSec: 0.08,
    parallaxIntensity: 10,
    scrollIntensity: 1,
    marqueeSpeedSec: 28,
    marqueeDirection: 'left',
    carouselAutoplay: false,
    carouselIntervalMs: 5000,
    hoverEffect: 'scale',
    videoHoverPreview: true,
    enableDragScroll: true,
    enableGeometricAccents: true,
  },
}

export function sanitizeSelectedWorkConfig(
  raw?: Partial<SelectedWorkSectionConfig>,
): SelectedWorkSectionConfig {
  const c = CMS_CONSTRAINTS

  const categories = (raw?.content?.categories ?? selectedWorkConfig.content.categories).map(
    (cat, idx) => ({
      ...cat,
      displayOrder: Number.isFinite(cat.displayOrder) ? cat.displayOrder : idx,
      label: cat.label.trim() || cat.slug,
    }),
  )

  const projects = (raw?.content?.projects ?? selectedWorkConfig.content.projects).map(
    (proj, idx) => ({
      ...proj,
      displayOrder: Number.isFinite(proj.displayOrder) ? proj.displayOrder : idx,
      projectLink: sanitizeSafeUrl(proj.projectLink),
      video: proj.video
        ? {
            ...proj.video,
            url: sanitizeSafeUrl(proj.video.url) ?? proj.video.url,
          }
        : null,
    }),
  )

  const content = {
    ...selectedWorkConfig.content,
    ...raw?.content,
    ctaHref: sanitizeSafeUrl(raw?.content?.ctaHref) ?? '#work',
    categories,
    projects,
  }

  const design = {
    ...selectedWorkConfig.design,
    ...raw?.design,
    cardSpacingPx: clamp(
      raw?.design?.cardSpacingPx ?? selectedWorkConfig.design.cardSpacingPx,
      c.cardSpacingPx.min,
      c.cardSpacingPx.max,
    ),
    borderRadiusPx: clamp(
      raw?.design?.borderRadiusPx ?? selectedWorkConfig.design.borderRadiusPx,
      c.borderRadiusPx.min,
      c.borderRadiusPx.max,
    ),
  }

  const desktop = {
    ...selectedWorkConfig.desktop,
    ...raw?.desktop,
    headingSizeScale: clamp(
      raw?.desktop?.headingSizeScale ?? selectedWorkConfig.desktop.headingSizeScale,
      c.headingScale.min,
      c.headingScale.max,
    ),
    bodySizePx: clamp(
      raw?.desktop?.bodySizePx ?? selectedWorkConfig.desktop.bodySizePx,
      c.bodySizePx.desktop.min,
      c.bodySizePx.desktop.max,
    ),
    paddingTop: clamp(
      raw?.desktop?.paddingTop ?? selectedWorkConfig.desktop.paddingTop,
      c.paddingY.desktop.min,
      c.paddingY.desktop.max,
    ),
    paddingBottom: clamp(
      raw?.desktop?.paddingBottom ?? selectedWorkConfig.desktop.paddingBottom,
      c.paddingY.desktop.min,
      c.paddingY.desktop.max,
    ),
    carouselSpacingPx: clamp(
      raw?.desktop?.carouselSpacingPx ?? selectedWorkConfig.desktop.carouselSpacingPx,
      c.carouselSpacingPx.min,
      c.carouselSpacingPx.max,
    ),
  }

  const mobile = {
    ...selectedWorkConfig.mobile,
    ...raw?.mobile,
    headingSizeScale: clamp(
      raw?.mobile?.headingSizeScale ?? selectedWorkConfig.mobile.headingSizeScale,
      c.headingScale.min,
      c.headingScale.max,
    ),
    bodySizePx: clamp(
      raw?.mobile?.bodySizePx ?? selectedWorkConfig.mobile.bodySizePx,
      c.bodySizePx.mobile.min,
      c.bodySizePx.mobile.max,
    ),
    paddingTop: clamp(
      raw?.mobile?.paddingTop ?? selectedWorkConfig.mobile.paddingTop,
      c.paddingY.mobile.min,
      c.paddingY.mobile.max,
    ),
    paddingBottom: clamp(
      raw?.mobile?.paddingBottom ?? selectedWorkConfig.mobile.paddingBottom,
      c.paddingY.mobile.min,
      c.paddingY.mobile.max,
    ),
    carouselSpacingPx: clamp(
      raw?.mobile?.carouselSpacingPx ?? selectedWorkConfig.mobile.carouselSpacingPx,
      c.carouselSpacingPx.min,
      c.carouselSpacingPx.max,
    ),
  }

  const animation = {
    ...selectedWorkConfig.animation,
    ...raw?.animation,
    durationSec: clamp(
      raw?.animation?.durationSec ?? selectedWorkConfig.animation.durationSec,
      c.animation.durationSec.min,
      c.animation.durationSec.max,
    ),
    staggerSec: clamp(
      raw?.animation?.staggerSec ?? selectedWorkConfig.animation.staggerSec,
      c.animation.staggerSec.min,
      c.animation.staggerSec.max,
    ),
    parallaxIntensity: clamp(
      raw?.animation?.parallaxIntensity ?? selectedWorkConfig.animation.parallaxIntensity,
      c.animation.parallaxIntensity.min,
      c.animation.parallaxIntensity.max,
    ),
  }

  return {
    id: raw?.id ?? selectedWorkConfig.id,
    type: 'portfolio',
    visible: raw?.visible ?? selectedWorkConfig.visible,
    displayOrder: raw?.displayOrder ?? selectedWorkConfig.displayOrder,
    content,
    design,
    desktop,
    mobile,
    animation,
  }
}

export function resolveDesignColors(design: SelectedWorkSectionConfig['design']) {
  return {
    bg: resolveSafeColor(design.backgroundColor, '#08080C'),
    heading: resolveSafeColor(design.headingColor, '#FFFFFF'),
    body: resolveSafeColor(design.bodyColor, '#B5B5C2'),
    accent: resolveSafeColor(design.accentColor, '#DAFF55'),
    buttonBg: resolveSafeColor(design.buttonBgColor, '#DAFF55'),
    buttonText: resolveSafeColor(design.buttonTextColor, '#0801A6'),
    border: resolveSafeColor(design.borderColor, 'rgba(255,255,255,0.12)'),
  }
}

/* -------------------------------------------------------------------------- */
/* CMS Collection Helpers — Portfolio Projects & Categories                   */
/* -------------------------------------------------------------------------- */

function reindexProjects(items: PortfolioItemConfig[]): PortfolioItemConfig[] {
  return items.map((item, idx) => ({ ...item, displayOrder: idx }))
}

export function addPortfolioProject(
  projects: PortfolioItemConfig[],
  payload: Omit<PortfolioItemConfig, 'id' | 'displayOrder'>,
): PortfolioItemConfig[] {
  const next: PortfolioItemConfig = {
    ...payload,
    id: `work-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    displayOrder: projects.length,
    projectLink: sanitizeSafeUrl(payload.projectLink),
  }
  return reindexProjects([...projects, next])
}

export function updatePortfolioProject(
  projects: PortfolioItemConfig[],
  id: string,
  patch: Partial<Omit<PortfolioItemConfig, 'id'>>,
): PortfolioItemConfig[] {
  return reindexProjects(
    projects.map((item) =>
      item.id === id
        ? {
            ...item,
            ...patch,
            projectLink:
              patch.projectLink !== undefined
                ? sanitizeSafeUrl(patch.projectLink)
                : item.projectLink,
          }
        : item,
    ),
  )
}

export function deletePortfolioProject(
  projects: PortfolioItemConfig[],
  id: string,
): PortfolioItemConfig[] {
  return reindexProjects(projects.filter((item) => item.id !== id))
}

export function duplicatePortfolioProject(
  projects: PortfolioItemConfig[],
  id: string,
): PortfolioItemConfig[] {
  const index = projects.findIndex((item) => item.id === id)
  if (index === -1) return projects
  const source = projects[index]
  const copy: PortfolioItemConfig = {
    ...source,
    id: `${source.id}-copy-${Math.random().toString(36).slice(2, 6)}`,
    title: `${source.title} (Copy)`,
    slug: `${source.slug}-copy`,
  }
  return reindexProjects([...projects.slice(0, index + 1), copy, ...projects.slice(index + 1)])
}

export function reorderPortfolioProjects(
  projects: PortfolioItemConfig[],
  fromIndex: number,
  toIndex: number,
): PortfolioItemConfig[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= projects.length ||
    toIndex >= projects.length
  ) {
    return projects
  }
  const next = [...projects]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return reindexProjects(next)
}

export function togglePortfolioProjectVisibility(
  projects: PortfolioItemConfig[],
  id: string,
): PortfolioItemConfig[] {
  return projects.map((item) => (item.id === id ? { ...item, visible: !item.visible } : item))
}

function reindexCategories(items: PortfolioCategoryItem[]): PortfolioCategoryItem[] {
  return items.map((item, idx) => ({ ...item, displayOrder: idx }))
}

export function addPortfolioCategory(
  categories: PortfolioCategoryItem[],
  payload: Omit<PortfolioCategoryItem, 'id' | 'displayOrder'>,
): PortfolioCategoryItem[] {
  const next: PortfolioCategoryItem = {
    ...payload,
    id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    displayOrder: categories.length,
  }
  return reindexCategories([...categories, next])
}

export function updatePortfolioCategory(
  categories: PortfolioCategoryItem[],
  id: string,
  patch: Partial<Omit<PortfolioCategoryItem, 'id'>>,
): PortfolioCategoryItem[] {
  return reindexCategories(
    categories.map((cat) => (cat.id === id ? { ...cat, ...patch } : cat)),
  )
}

export function deletePortfolioCategory(
  categories: PortfolioCategoryItem[],
  id: string,
): PortfolioCategoryItem[] {
  return reindexCategories(categories.filter((cat) => cat.id !== id))
}

export function reorderPortfolioCategories(
  categories: PortfolioCategoryItem[],
  fromIndex: number,
  toIndex: number,
): PortfolioCategoryItem[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= categories.length ||
    toIndex >= categories.length
  ) {
    return categories
  }
  const next = [...categories]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return reindexCategories(next)
}

export function togglePortfolioCategoryVisibility(
  categories: PortfolioCategoryItem[],
  id: string,
): PortfolioCategoryItem[] {
  return categories.map((cat) => (cat.id === id ? { ...cat, visible: !cat.visible } : cat))
}
