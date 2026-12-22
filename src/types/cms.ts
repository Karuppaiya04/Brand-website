/**
 * Phase A — Typed CMS & Dynamic Section Configuration Architecture
 *
 * Defines the validated contract between Supabase persistence, the dynamic
 * section registry, the visual three-panel editor, and preserved studio sections.
 * Uses erasable TypeScript syntax only (`erasableSyntaxOnly: true`).
 */

export type BrandColorToken =
  | 'deep'
  | 'electric'
  | 'violet'
  | 'lavender'
  | 'coral'
  | 'royal'
  | 'lime'
  | 'ink'
  | 'panel'
  | 'white'
  | 'muted'

/** Either a curated studio palette token or a validated `#RRGGBB` / `#RRGGBBAA` hex color. */
export type ColorValue =
  | { kind: 'token'; token: BrandColorToken }
  | { kind: 'hex'; value: `#${string}` }

export type GradientPreset =
  | 'none'
  | 'brand'
  | 'brand-reverse'
  | 'deep-radial'
  | 'ink-surface'

export type AspectRatioPreset = 'auto' | '1/1' | '4/3' | '16/9' | '4/5' | '3/2'
export type TextAlignOption = 'left' | 'center' | 'right'
export type MaxWidthPreset = 'studio' | 'narrow' | 'wide' | 'full'
export type ImagePosition = 'left' | 'right' | 'top' | 'bottom' | 'background'
export type CardWidthPreset = 'auto' | 'compact' | 'regular' | 'wide'
export type AnimationIntensity = 'none' | 'subtle' | 'standard' | 'expressive'

export type EntrancePreset =
  | 'none'
  | 'fade-up'
  | 'fade-in'
  | 'mask-reveal'
  | 'slide-left'
  | 'slide-right'
  | 'stagger-lines'

export type HoverPreset = 'none' | 'lift' | 'scale' | 'tilt' | 'magnetic'
export type MarqueeDirection = 'left' | 'right'

/**
 * Single source of truth for safe numeric validation bounds.
 * Shared across future Zod validators, database constraints, and admin range inputs.
 */
export const CMS_CONSTRAINTS = {
  headingScale: { min: 0.75, max: 1.35, step: 0.05 },
  bodySizePx: {
    desktop: { min: 14, max: 24, step: 1 },
    mobile: { min: 13, max: 20, step: 1 },
  },
  paddingX: {
    desktop: { min: 0, max: 120, step: 4 },
    mobile: { min: 0, max: 40, step: 4 },
  },
  paddingY: {
    desktop: { min: 0, max: 200, step: 4 },
    mobile: { min: 0, max: 120, step: 4 },
  },
  columns: {
    desktop: { min: 1, max: 6, step: 1 },
    mobile: { min: 1, max: 2, step: 1 },
  },
  cardSpacingPx: { min: 8, max: 48, step: 4 },
  carouselSpacingPx: { min: 8, max: 48, step: 4 },
  borderRadiusPx: { min: 0, max: 48, step: 2 },
  fontWeight: [400, 500, 600, 700, 800] as const,
  animation: {
    durationSec: { min: 0.15, max: 1.8, step: 0.05 },
    delaySec: { min: 0, max: 1.2, step: 0.05 },
    staggerSec: { min: 0, max: 0.3, step: 0.01 },
    parallaxIntensity: { min: 0, max: 20, step: 1 },
    scrollIntensity: { min: 0, max: 1.5, step: 0.05 },
    marqueeSpeedSec: { min: 8, max: 60, step: 2 },
    carouselIntervalMs: { min: 2000, max: 12000, step: 500 },
  },
  trustedBrands: {
    logoOpacity: { min: 0.35, max: 1, step: 0.05 },
    edgeFadeWidthPct: { min: 0, max: 20, step: 1 },
    hoverScale: { min: 1, max: 1.08, step: 0.01 },
    desktop: {
      logoHeightPx: { min: 28, max: 72, step: 2 },
      logoGapPx: { min: 32, max: 128, step: 4 },
      paddingY: { min: 12, max: 72, step: 4 },
      paddingX: { min: 0, max: 80, step: 4 },
    },
    mobile: {
      logoHeightPx: { min: 20, max: 44, step: 2 },
      logoGapPx: { min: 20, max: 64, step: 4 },
      paddingY: { min: 8, max: 48, step: 4 },
      paddingX: { min: 0, max: 40, step: 4 },
    },
    marqueeSpeedSec: { min: 10, max: 60, step: 2 },
  },
  services: {
    desktop: {
      headingSizePx: { min: 40, max: 96, step: 2 },
      cardWidthPx: { min: 300, max: 480, step: 8 },
      cardHeightPx: { min: 290, max: 540, step: 8 },
      cardPaddingPx: { min: 18, max: 40, step: 2 },
      cardGapPx: { min: 12, max: 36, step: 2 },
      artworkSizePx: { min: 104, max: 260, step: 8 },
      paddingY: { min: 28, max: 140, step: 4 },
    },
    mobile: {
      headingSizePx: { min: 28, max: 52, step: 2 },
      cardWidthPct: { min: 76, max: 92, step: 1 },
      cardHeightPx: { min: 260, max: 460, step: 8 },
      cardPaddingPx: { min: 14, max: 28, step: 2 },
      cardGapPx: { min: 10, max: 24, step: 2 },
      artworkSizePx: { min: 84, max: 190, step: 4 },
      paddingY: { min: 24, max: 96, step: 4 },
    },
    hoverDurationMs: { min: 250, max: 800, step: 25 },
    artworkRotationDeg: { min: -16, max: 16, step: 1 },
    artworkScale: { min: 1, max: 1.18, step: 0.01 },
  },
  typographyMarquee: {
    desktop: {
      fontSizePx: { min: 64, max: 176, step: 4 },
      textGapPx: { min: 24, max: 80, step: 4 },
      separatorSizePx: { min: 28, max: 92, step: 4 },
      rowGapPx: { min: 8, max: 36, step: 2 },
      paddingY: { min: 16, max: 112, step: 4 },
    },
    mobile: {
      fontSizePx: { min: 34, max: 76, step: 2 },
      textGapPx: { min: 14, max: 44, step: 2 },
      separatorSizePx: { min: 18, max: 48, step: 2 },
      rowGapPx: { min: 6, max: 24, step: 2 },
      paddingY: { min: 12, max: 64, step: 4 },
    },
    outlineWidthPx: { min: 1, max: 3, step: 0.25 },
    letterSpacingEm: { min: -0.07, max: 0.02, step: 0.005 },
    rowSpeedSec: { min: 10, max: 60, step: 2 },
    entranceDurationSec: { min: 0.35, max: 1.2, step: 0.05 },
    scrollVelocityIntensity: { min: 0, max: 1.5, step: 0.05 },
  },
  approach: {
    desktop: {
      bgHeadingSizePx: { min: 100, max: 280, step: 8 },
      cardWidthPx: { min: 220, max: 400, step: 8 },
      cardMinHeightPx: { min: 156, max: 320, step: 8 },
      cardPaddingPx: { min: 16, max: 36, step: 2 },
      maxRotationDeg: { min: 0, max: 10, step: 1 },
      paddingY: { min: 28, max: 140, step: 4 },
    },
    mobile: {
      bgHeadingSizePx: { min: 48, max: 96, step: 4 },
      cardWidthPct: { min: 86, max: 100, step: 1 },
      cardMinHeightPx: { min: 88, max: 240, step: 8 },
      cardGapPx: { min: 8, max: 28, step: 2 },
      cardTitleSizePx: { min: 18, max: 32, step: 1 },
      cardDescSizePx: { min: 13, max: 18, step: 1 },
      paddingY: { min: 24, max: 96, step: 4 },
    },
    scrubIntensity: { min: 0.3, max: 2.0, step: 0.1 },
    scrollDurationPerCardVh: { min: 18, max: 90, step: 2 },
  },
  showreel: {
    desktop: {
      headingSizePx: { min: 36, max: 112, step: 2 },
      paddingY: { min: 28, max: 160, step: 4 },
      paddingX: { min: 0, max: 80, step: 4 },
      headingGapPx: { min: 12, max: 64, step: 4 },
      initialWidthPct: { min: 68, max: 95, step: 1 },
      expandedWidthPct: { min: 85, max: 100, step: 1 },
      borderRadiusPx: { min: 0, max: 32, step: 2 },
      playButtonSizePx: { min: 48, max: 128, step: 4 },
    },
    mobile: {
      headingSizePx: { min: 26, max: 54, step: 2 },
      descSizePx: { min: 13, max: 18, step: 1 },
      paddingY: { min: 24, max: 80, step: 4 },
      paddingX: { min: 12, max: 32, step: 2 },
      headingGapPx: { min: 12, max: 40, step: 2 },
      borderRadiusPx: { min: 0, max: 24, step: 2 },
      playButtonSizePx: { min: 44, max: 84, step: 4 },
    },
    overlayOpacity: { min: 0, max: 0.75, step: 0.05 },
    scrubIntensity: { min: 0.3, max: 2.0, step: 0.1 },
    videoScale: { min: 0.95, max: 1.25, step: 0.01 },
    magneticIntensity: { min: 0, max: 24, step: 2 },
    montageDurationMs: { min: 1800, max: 8000, step: 200 },
    modalDurationMs: { min: 150, max: 600, step: 25 },
  },
  resultsImpact: {
    desktop: {
      headingSizePx: { min: 40, max: 104, step: 2 },
      numberSizePx: { min: 52, max: 160, step: 4 },
      labelSizePx: { min: 14, max: 24, step: 1 },
      cardMinHeightPx: { min: 136, max: 360, step: 8 },
      cardPaddingPx: { min: 16, max: 48, step: 2 },
      cardGapPx: { min: 12, max: 36, step: 2 },
      artworkSizePx: { min: 32, max: 88, step: 4 },
      paddingY: { min: 28, max: 140, step: 4 },
      paddingX: { min: 0, max: 80, step: 4 },
    },
    mobile: {
      headingSizePx: { min: 28, max: 54, step: 2 },
      numberSizePx: { min: 36, max: 80, step: 2 },
      labelSizePx: { min: 12, max: 18, step: 1 },
      cardMinHeightPx: { min: 108, max: 280, step: 8 },
      cardPaddingPx: { min: 14, max: 28, step: 2 },
      cardGapPx: { min: 10, max: 24, step: 2 },
      artworkSizePx: { min: 22, max: 56, step: 2 },
      paddingY: { min: 24, max: 96, step: 4 },
      paddingX: { min: 12, max: 32, step: 2 },
    },
    counterDurationSec: { min: 0.4, max: 3.0, step: 0.1 },
    hoverScale: { min: 1, max: 1.06, step: 0.005 },
  },
  aboutUs: {
    desktop: {
      headingSizePx: { min: 40, max: 120, step: 2 },
      statementSizePx: { min: 20, max: 44, step: 2 },
      descriptionSizePx: { min: 14, max: 22, step: 1 },
      disciplinesNumberSizePx: { min: 56, max: 140, step: 4 },
      paddingY: { min: 28, max: 160, step: 4 },
      paddingX: { min: 0, max: 80, step: 4 },
      contentGapPx: { min: 20, max: 80, step: 4 },
      borderRadiusPx: { min: 0, max: 28, step: 2 },
      artworkSizePx: { min: 28, max: 76, step: 4 },
    },
    mobile: {
      headingSizePx: { min: 28, max: 58, step: 2 },
      statementSizePx: { min: 18, max: 32, step: 1 },
      descriptionSizePx: { min: 14, max: 18, step: 1 },
      disciplinesNumberSizePx: { min: 44, max: 96, step: 4 },
      paddingY: { min: 24, max: 104, step: 4 },
      paddingX: { min: 12, max: 32, step: 2 },
      contentGapPx: { min: 12, max: 48, step: 4 },
      borderRadiusPx: { min: 0, max: 24, step: 2 },
      artworkSizePx: { min: 20, max: 48, step: 2 },
    },
    animation: {
      headingEntranceDurationSec: { min: 0.4, max: 1.5, step: 0.05 },
      imageMaskDurationMs: { min: 500, max: 1400, step: 50 },
      imageMaskStaggerMs: { min: 0, max: 450, step: 25 },
      primaryParallaxPx: { min: 0, max: 64, step: 4 },
      secondaryParallaxPx: { min: 0, max: 72, step: 4 },
      textRevealScrub: { min: 0.2, max: 1.6, step: 0.1 },
      magneticIntensityPx: { min: 0, max: 14, step: 1 },
    },
  },
  testimonials: {
    desktop: {
      headingSizePx: { min: 40, max: 104, step: 2 },
      quoteSizePx: { min: 20, max: 44, step: 1 },
      quoteLineHeight: { min: 1.2, max: 1.7, step: 0.05 },
      clientNameSizePx: { min: 16, max: 26, step: 1 },
      designationSizePx: { min: 13, max: 18, step: 1 },
      activePortraitWidthPct: { min: 24, max: 36, step: 1 },
      nextPortraitWidthPct: { min: 12, max: 24, step: 1 },
      borderRadiusPx: { min: 0, max: 28, step: 2 },
      contentGapPx: { min: 16, max: 56, step: 4 },
      navButtonSizePx: { min: 40, max: 64, step: 2 },
      paddingY: { min: 28, max: 160, step: 4 },
      paddingX: { min: 0, max: 80, step: 4 },
      artworkSizePx: { min: 24, max: 64, step: 4 },
    },
    mobile: {
      headingSizePx: { min: 28, max: 52, step: 2 },
      quoteSizePx: { min: 17, max: 30, step: 1 },
      quoteLineHeight: { min: 1.25, max: 1.7, step: 0.05 },
      clientNameSizePx: { min: 15, max: 22, step: 1 },
      designationSizePx: { min: 12, max: 16, step: 1 },
      portraitWidthPct: { min: 58, max: 90, step: 2 },
      borderRadiusPx: { min: 0, max: 24, step: 2 },
      contentSpacingPx: { min: 12, max: 36, step: 2 },
      navButtonSizePx: { min: 38, max: 52, step: 2 },
      paddingY: { min: 24, max: 96, step: 4 },
      paddingX: { min: 12, max: 32, step: 2 },
      artworkSizePx: { min: 20, max: 44, step: 2 },
    },
    animation: {
      portraitTransitionDurationSec: { min: 0.35, max: 1.2, step: 0.05 },
      quoteTransitionDurationSec: { min: 0.3, max: 1.0, step: 0.05 },
      textStaggerSec: { min: 0.02, max: 0.14, step: 0.01 },
      imageZoomIntensity: { min: 1, max: 1.15, step: 0.01 },
      imageParallaxIntensity: { min: 0, max: 48, step: 4 },
      autoplayIntervalMs: { min: 3000, max: 15000, step: 500 },
    },
  },
  faq: {
    desktop: {
      headingSizePx: { min: 40, max: 100, step: 2 },
      headingLineHeight: { min: 0.92, max: 1.2, step: 0.02 },
      questionSizePx: { min: 16, max: 32, step: 1 },
      answerSizePx: { min: 14, max: 20, step: 1 },
      numberSizePx: { min: 11, max: 16, step: 1 },
      rowPaddingY: { min: 10, max: 36, step: 2 },
      controlDiameterPx: { min: 36, max: 54, step: 2 },
      leftColumnWidthPct: { min: 32, max: 44, step: 1 },
      columnGapPx: { min: 32, max: 96, step: 4 },
      paddingY: { min: 28, max: 160, step: 4 },
      paddingX: { min: 0, max: 80, step: 4 },
      artworkSizePx: { min: 24, max: 60, step: 4 },
    },
    mobile: {
      headingSizePx: { min: 28, max: 52, step: 2 },
      headingLineHeight: { min: 0.95, max: 1.25, step: 0.02 },
      questionSizePx: { min: 15, max: 24, step: 1 },
      answerSizePx: { min: 14, max: 18, step: 1 },
      numberSizePx: { min: 10, max: 14, step: 1 },
      rowPaddingY: { min: 10, max: 28, step: 2 },
      controlDiameterPx: { min: 34, max: 48, step: 2 },
      paddingY: { min: 24, max: 96, step: 4 },
      paddingX: { min: 12, max: 32, step: 2 },
      artworkSizePx: { min: 20, max: 44, step: 2 },
    },
    animation: {
      accordionDurationSec: { min: 0.2, max: 0.8, step: 0.05 },
      iconMorphDurationSec: { min: 0.15, max: 0.6, step: 0.05 },
    },
  },
  contactEnquiry: {
    desktop: {
      headingSizePx: { min: 36, max: 112, step: 2 },
      headingLineHeight: { min: 0.92, max: 1.2, step: 0.02 },
      descriptionSizePx: { min: 13, max: 22, step: 1 },
      groupHeadingSizePx: { min: 14, max: 28, step: 1 },
      fieldFontSizePx: { min: 13, max: 18, step: 1 },
      fieldHeightPx: { min: 36, max: 66, step: 2 },
      textareaHeightPx: { min: 48, max: 260, step: 8 },
      submitButtonHeightPx: { min: 42, max: 76, step: 2 },
      leftColumnWidthPct: { min: 36, max: 48, step: 1 },
      columnGapPx: { min: 28, max: 96, step: 4 },
      groupSpacingPx: { min: 6, max: 52, step: 2 },
      fieldSpacingPx: { min: 6, max: 28, step: 2 },
      paddingY: { min: 20, max: 160, step: 4 },
      paddingX: { min: 0, max: 80, step: 4 },
      artworkSizePx: { min: 24, max: 64, step: 4 },
    },
    mobile: {
      headingSizePx: { min: 26, max: 56, step: 2 },
      headingLineHeight: { min: 0.96, max: 1.25, step: 0.02 },
      descriptionSizePx: { min: 13, max: 18, step: 1 },
      groupHeadingSizePx: { min: 14, max: 22, step: 1 },
      fieldFontSizePx: { min: 14, max: 18, step: 1 },
      fieldHeightPx: { min: 36, max: 60, step: 2 },
      textareaHeightPx: { min: 48, max: 220, step: 8 },
      submitButtonHeightPx: { min: 42, max: 64, step: 2 },
      groupSpacingPx: { min: 6, max: 40, step: 2 },
      fieldSpacingPx: { min: 6, max: 24, step: 2 },
      paddingY: { min: 18, max: 96, step: 4 },
      paddingX: { min: 12, max: 32, step: 2 },
      artworkSizePx: { min: 20, max: 44, step: 2 },
    },
    animation: {
      headingDurationSec: { min: 0.35, max: 1.2, step: 0.05 },
      formStaggerSec: { min: 0.02, max: 0.14, step: 0.01 },
      gradientSpeedSec: { min: 6, max: 30, step: 2 },
      geometricRotationIntensity: { min: 0, max: 20, step: 1 },
      pointerIntensityPx: { min: 0, max: 20, step: 2 },
    },
    limits: {
      maxDescriptionChars: { min: 200, max: 5000, step: 100 },
      maxAttachments: { min: 1, max: 5, step: 1 },
      maxAttachmentBytes: 10 * 1024 * 1024,
    },
  },
  media: {
    maxImageBytes: 5 * 1024 * 1024,
    maxLogoBytes: 2 * 1024 * 1024,
    maxVideoBytes: 50 * 1024 * 1024,
    allowedImageMimeTypes: ['image/webp', 'image/png', 'image/jpeg', 'image/avif'] as const,
    allowedLogoMimeTypes: ['image/svg+xml', 'image/png', 'image/webp'] as const,
    allowedVideoMimeTypes: ['video/mp4', 'video/webm'] as const,
  },
} as const

export type FontWeightOption = (typeof CMS_CONSTRAINTS.fontWeight)[number]

/**
 * Media asset reference stored inside CMS JSONB configs.
 * Large binaries live in Supabase Storage; `mediaId` enables dependency tracking
 * so assets referenced by published sections cannot be accidentally deleted.
 */
export interface MediaRef {
  mediaId: string | null
  url: string
  alt: string
  width?: number
  height?: number
  mimeType?: string
}

export interface LinkTarget {
  label: string
  href: string
  kind: 'anchor' | 'route' | 'external' | 'modal'
  openInNewTab?: boolean
}

export interface RepeatableItemBase {
  id: string
  enabled: boolean
  order: number
}

export interface SectionDesignSettings {
  visible: boolean
  backgroundColor: ColorValue
  gradientPreset: GradientPreset
  headingColor: ColorValue
  bodyColor: ColorValue
  accentColor: ColorValue
  buttonBgColor: ColorValue
  buttonTextColor: ColorValue
  borderColor: ColorValue
  headingWeight: FontWeightOption
  bodyWeight: FontWeightOption
  textAlign: TextAlignOption
  maxWidth: MaxWidthPreset
  cardSpacingPx: number
  borderRadiusPx: number
  imageAspectRatio: AspectRatioPreset
  columnCount: number
}

export interface ResponsiveSectionSettings {
  visible: boolean
  headingSizeScale: number
  bodySizePx: number
  paddingX: number
  paddingTop: number
  paddingBottom: number
  columns: number
  imagePosition: ImagePosition
  imageAspectRatio: AspectRatioPreset
  contentAlign: TextAlignOption
  cardWidth: CardWidthPreset
  carouselSpacingPx: number
  animationIntensity: AnimationIntensity
}

export interface SectionAnimationSettings {
  enabled: boolean
  mobileEnabled: boolean
  entrancePreset: EntrancePreset
  durationSec: number
  delaySec: number
  staggerSec: number
  parallaxIntensity: number
  scrollIntensity: number
  marqueeSpeedSec: number
  marqueeDirection: MarqueeDirection
  carouselAutoplay: boolean
  carouselIntervalMs: number
  hoverEffect: HoverPreset
}

export type SectionType =
  | 'hero'
  | 'marquee_band'
  | 'trusted_brands'
  | 'services'
  | 'portfolio'
  | 'about_approach'
  | 'showreel'
  | 'results_impact'
  | 'about_us'
  | 'testimonials'
  | 'faq'
  | 'contact_cta'
  | 'footer'

/* -------------------------------------------------------------------------- */
/* Section-Specific Content Schemas                                           */
/* -------------------------------------------------------------------------- */

export interface HeroFloatingChip extends RepeatableItemBase {
  label: string
  iconName: 'clapperboard' | 'pen-tool' | 'sparkles' | 'video' | 'camera' | 'layers'
  position: 'top-left' | 'bottom-right'
  depth: number
}

export interface HeroHeadlineLine {
  text: string
  emphasized: boolean
}

export interface HeroSectionContent {
  eyebrow: string
  headlineLines: HeroHeadlineLine[]
  description: string
  primaryCta: LinkTarget
  secondaryCtaLabel: string
  showreelVideo: MediaRef | null
  showreelTitle: string
  heroPortrait: MediaRef
  heroPortraitMobile: MediaRef | null
  floatingChips: HeroFloatingChip[]
  bottomTickerServices: string[]
  badgeRingText: string
  showScrollCue: boolean
}

export type GeometricSeparatorShape =
  | 'triangle'
  | 'circle'
  | 'semicircle'
  | 'square'
  | 'custom'

export interface MarqueeBandItem {
  id: string
  text: string
  styleMode: 'solid' | 'outlined'
  textColor: ColorValue | null
  separatorShape: GeometricSeparatorShape
  separatorColor: ColorValue | null
  customSeparator: MediaRef | null
  displayOrder: number
  visible: boolean
}

export interface TypographyMarqueeRowConfig {
  id: string
  direction: MarqueeDirection
  speedSec: number
  displayOrder: number
  visible: boolean
  items: MarqueeBandItem[]
}

export interface MarqueeBandSectionContent {
  ariaLabel: string
  rows: TypographyMarqueeRowConfig[]
}

export interface TypographyMarqueeDesignSettings extends SectionDesignSettings {
  solidTextColor: ColorValue
  outlineColor: ColorValue
  outlineWidthPx: number
  fontFamily: 'display' | 'sans'
  letterSpacingEm: number
  textTransform: 'uppercase' | 'none' | 'capitalize'
  edgeFadeEnabled: boolean
  edgeFadeWidthPct: number
}

export interface TypographyMarqueeDesktopSettings extends ResponsiveSectionSettings {
  fontSizePx: number
  textGapPx: number
  separatorSizePx: number
  rowGapPx: number
}

export interface TypographyMarqueeMobileSettings extends ResponsiveSectionSettings {
  fontSizePx: number
  textGapPx: number
  separatorSizePx: number
  rowGapPx: number
}

export interface TypographyMarqueeAnimationSettings extends SectionAnimationSettings {
  pauseOnHover: boolean
  enableEntrance: boolean
  entranceDurationSec: number
  enableShapeAnimation: boolean
  enableScrollVelocity: boolean
  scrollVelocityIntensity: number
  showPlayPauseControl: boolean
}

export interface TypographyMarqueeSectionConfig {
  id: string
  type: 'marquee_band'
  visible: boolean
  displayOrder: number
  content: MarqueeBandSectionContent
  design: TypographyMarqueeDesignSettings
  desktop: TypographyMarqueeDesktopSettings
  mobile: TypographyMarqueeMobileSettings
  animation: TypographyMarqueeAnimationSettings
}

export interface TrustedBrandLogoItem {
  id: string
  brandName: string
  image: MediaRef
  altText: string
  websiteUrl: string | null
  displayOrder: number
  visible: boolean
  isPlaceholder?: boolean
}

export interface TrustedBrandsDesignSettings {
  visible: boolean
  backgroundColor: ColorValue
  logoOpacity: number
  hoverColorTreatment: 'original' | 'brighten'
  edgeFadeEnabled: boolean
  edgeFadeWidthPct: number
}

export interface TrustedBrandsResponsiveSettings {
  visible: boolean
  logoHeightPx: number
  logoGapPx: number
  paddingTopPx: number
  paddingBottomPx: number
  paddingXPx: number
}

export interface TrustedBrandsAnimationSettings {
  enabled: boolean
  mobileEnabled: boolean
  marqueeSpeedSec: number
  marqueeDirection: MarqueeDirection
  pauseOnHover: boolean
  pauseOnFocus: boolean
  showPlayPauseControl: boolean
  hoverScale: number
}

export interface TrustedBrandsSectionContent {
  ariaLabel: string
  sourceMode: 'collection' | 'inline'
  selectedBrandIds: string[]
  logos: TrustedBrandLogoItem[]
}

export interface TrustedBrandsSectionConfig {
  id: string
  type: 'trusted_brands'
  visible: boolean
  displayOrder: number
  content: TrustedBrandsSectionContent
  design: TrustedBrandsDesignSettings
  desktop: TrustedBrandsResponsiveSettings
  mobile: TrustedBrandsResponsiveSettings
  animation: TrustedBrandsAnimationSettings
}

export interface ServiceCapabilityItem extends RepeatableItemBase {
  text: string
}

export interface ServiceCardConfig {
  id: string
  number: string
  slug: string
  title: string
  description: string
  detailedDescription: string
  capabilities: ServiceCapabilityItem[]
  artwork: MediaRef
  mobileArtwork: MediaRef | null
  artworkAlt: string
  defaultSurface: 'dark' | 'lavender' | 'custom'
  defaultBgColor: ColorValue
  defaultTextColor: ColorValue
  defaultMutedColor: ColorValue
  hoverBgColor: ColorValue
  hoverTextColor: ColorValue
  ctaLabel: string
  ctaHref: string | null
  displayOrder: number
  visible: boolean
  isPlaceholder?: boolean
}

export interface ServicesSectionContent {
  eyebrow: string
  showSparkleIcon: boolean
  headingLine1: string
  headingLine2Prefix: string
  headingLine2Highlight: string
  description: string
  sourceMode: 'inline' | 'collection'
  selectedServiceIds: string[]
  services: ServiceCardConfig[]
}

export interface ServicesDesktopSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  cardWidthPx: number
  cardHeightPx: number
  cardPaddingPx: number
  cardGapPx: number
  visibleCardCount: number
  artworkSizePx: number
}

export interface ServicesMobileSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  cardWidthPct: number
  cardHeightPx: number
  cardPaddingPx: number
  cardGapPx: number
  artworkSizePx: number
  showNavigation: boolean
}

export interface ServicesAnimationSettings extends SectionAnimationSettings {
  enableEntrance: boolean
  enableHover: boolean
  hoverDurationMs: number
  artworkRotationDeg: number
  artworkScale: number
  enablePointerTracking: boolean
  enableDragScroll: boolean
  carouselTransitionMs: number
}

export interface ServicesSectionConfig {
  id: string
  type: 'services'
  visible: boolean
  displayOrder: number
  content: ServicesSectionContent
  design: SectionDesignSettings
  desktop: ServicesDesktopSettings
  mobile: ServicesMobileSettings
  animation: ServicesAnimationSettings
}

export type PortfolioServiceSlug =
  | 'branding'
  | 'content-production'
  | 'video-editing'
  | 'graphic-designing'
  | 'social-media-management'

export type PortfolioAspectRatio = '16/10' | '16/9' | '4/5' | '9/16' | '1/1'

export interface PortfolioCategoryItem {
  id: string
  slug: 'all' | PortfolioServiceSlug | string
  label: string
  displayOrder: number
  visible: boolean
}

export interface PortfolioItemConfig {
  id: string
  title: string
  slug: string
  categorySlug: string
  clientName: string
  description: string
  deliverables: string[]
  coverImage: MediaRef
  mobileCoverImage: MediaRef | null
  gallery: MediaRef[]
  mediaType: 'image' | 'video'
  video: MediaRef | null
  videoThumbnail: MediaRef | null
  mediaAspectRatio: PortfolioAspectRatio
  projectLink: string | null
  featured: boolean
  displayOrder: number
  visible: boolean
  isPlaceholder?: boolean
}

export interface PortfolioSectionContent {
  eyebrow: string
  headingPrefix: string
  headingHighlight: string
  headingSuffix: string
  description: string
  ctaLabel: string
  ctaHref: string
  layoutMode: 'carousel' | 'featured-grid'
  sourceMode: 'inline' | 'collection' | 'featured_only'
  selectedProjectIds: string[]
  enableCategoryFilter: boolean
  categories: PortfolioCategoryItem[]
  projects: PortfolioItemConfig[]
}

export interface SelectedWorkSectionConfig {
  id: string
  type: 'portfolio'
  visible: boolean
  displayOrder: number
  content: PortfolioSectionContent
  design: SectionDesignSettings
  desktop: ResponsiveSectionSettings
  mobile: ResponsiveSectionSettings
  animation: SectionAnimationSettings & {
    videoHoverPreview: boolean
    enableDragScroll: boolean
    enableGeometricAccents: boolean
  }
}

export type ApproachEntranceDirection =
  | 'lower-left'
  | 'lower-right'
  | 'lower-center'
  | 'left'
  | 'right'

export type ApproachArtworkKind =
  | 'triangle'
  | 'orbital'
  | 'prism'
  | 'reticle'
  | 'growth'
  | 'custom'

export interface ApproachStep {
  id: string
  stepNumber: string
  title: string
  description: string
  backgroundColor: ColorValue
  textColor: ColorValue
  artworkKind: ApproachArtworkKind
  customArtwork: MediaRef | null
  artworkAlt: string
  desktopLane: 'left' | 'center' | 'right'
  mobileAlign: 'left' | 'right' | 'center'
  entranceDirection: ApproachEntranceDirection
  animationIntensity: number
  displayOrder: number
  visible: boolean
}

export interface AboutApproachSectionContent {
  eyebrow: string
  introHeading: string
  backgroundHeading: string
  description: string
  steps: ApproachStep[]
}

export interface ApproachDesignSettings extends SectionDesignSettings {
  backgroundHeadingColor: ColorValue
  backgroundHeadingOpacity: number
  showGeometricAccents: boolean
  artworkSizePx: number
  showProgressIndicator: boolean
}

export interface ApproachDesktopSettings extends ResponsiveSectionSettings {
  backgroundHeadingSizePx: number
  cardWidthPx: number
  cardMinHeightPx: number
  cardPaddingPx: number
  maxRotationDeg: number
  layerSpacingPx: number
}

export interface ApproachMobileSettings extends ResponsiveSectionSettings {
  backgroundHeadingSizePx: number
  cardWidthPct: number
  cardMinHeightPx: number
  cardGapPx: number
  cardTitleSizePx: number
  cardDescSizePx: number
  cardPaddingPx: number
  cardBorderRadiusPx: number
  artworkSizePx: number
}

export interface ApproachAnimationSettings extends SectionAnimationSettings {
  enableScrollAnimation: boolean
  enableDesktopPin: boolean
  scrollDurationPerCardVh: number
  scrubIntensity: number
  cardRotationIntensity: number
  cardScaleIntensity: number
  animateBackgroundHeading: boolean
  animateGeometricAccents: boolean
}

export interface OurApproachSectionConfig {
  id: string
  type: 'about_approach'
  visible: boolean
  displayOrder: number
  content: AboutApproachSectionContent
  design: ApproachDesignSettings
  desktop: ApproachDesktopSettings
  mobile: ApproachMobileSettings
  animation: ApproachAnimationSettings
}

export interface TestimonialItemConfig {
  id: string
  clientName: string
  designation: string
  companyName: string
  quote: string
  serviceCategory: PortfolioServiceSlug | string
  desktopPortrait: MediaRef | null
  mobilePortrait: MediaRef | null
  portraitAlt: string
  portraitObjectPosition: string
  companyLogo: MediaRef | null
  verifiedRating: number | null
  videoUrl: string | null
  videoProvider: ShowreelVideoProvider
  videoThumbnail: MediaRef | null
  captionsUrl: string | null
  projectReference: string | null
  accentTint: ColorValue
  displayOrder: number
  visible: boolean
  enabled: boolean
  approved: boolean
  isPlaceholder?: boolean
}

export interface TestimonialsSectionContent {
  showHeading: boolean
  showDescription: boolean
  headingLine1: string
  headingHighlight: string
  description: string
  showServiceCategory: boolean
  showCompanyLogo: boolean
  showVerifiedRating: boolean
  showVideoTrigger: boolean
  emptyFallbackHeadline: string
  emptyFallbackBody: string
  sourceMode: 'inline' | 'collection'
  selectedTestimonialIds: string[]
  testimonials: TestimonialItemConfig[]
}

export interface TestimonialsDesignSettings extends SectionDesignSettings {
  highlightColor: ColorValue
  quoteColor: ColorValue
  quoteMarkColor: ColorValue
  clientNameColor: ColorValue
  designationColor: ColorValue
  prevButtonBgColor: ColorValue
  prevButtonBorderColor: ColorValue
  prevButtonIconColor: ColorValue
  nextButtonBgColor: ColorValue
  nextButtonIconColor: ColorValue
  progressTrackColor: ColorValue
  progressFillColor: ColorValue
  portraitFrameBgColor: ColorValue
  showPaginationDots: boolean
  showGeometricAccents: boolean
  accentVisibility: {
    triangle: boolean
    circle: boolean
    semicircle: boolean
    square: boolean
  }
  emptyBehavior: 'fallback' | 'hide'
  showPlaceholdersInDev: boolean
}

export interface TestimonialsDesktopSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  headingAlign: TextAlignOption
  quoteSizePx: number
  quoteLineHeight: number
  clientNameSizePx: number
  designationSizePx: number
  activePortraitWidthPct: number
  activePortraitAspectRatio: '3/4' | '4/5'
  nextPortraitWidthPct: number
  portraitBorderRadiusPx: number
  contentGapPx: number
  navButtonSizePx: number
  navAlign: TextAlignOption
  artworkSizePx: number
  showNextPortrait: boolean
}

export interface TestimonialsMobileSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  headingAlign: TextAlignOption
  quoteSizePx: number
  quoteLineHeight: number
  clientNameSizePx: number
  designationSizePx: number
  portraitWidthPct: number
  portraitAspectRatio: '3/4' | '4/5'
  portraitBorderRadiusPx: number
  contentSpacingPx: number
  showNextPortrait: boolean
  showNavigation: boolean
  navButtonSizePx: number
  artworkSizePx: number
}

export interface TestimonialsAnimationSettings extends SectionAnimationSettings {
  enableEntrance: boolean
  enablePortraitTransition: boolean
  portraitTransitionDurationSec: number
  quoteTransitionDurationSec: number
  textStaggerSec: number
  imageZoomIntensity: number
  imageParallaxIntensity: number
  grayscaleInactive: boolean
  enableLooping: boolean
  enableAutoplay: boolean
  autoplayIntervalMs: number
  enableDrag: boolean
  enableMobileSwipe: boolean
  enableGeometricAnimation: boolean
}

export interface TestimonialsSectionConfig {
  id: string
  type: 'testimonials'
  visible: boolean
  displayOrder: number
  content: TestimonialsSectionContent
  design: TestimonialsDesignSettings
  desktop: TestimonialsDesktopSettings
  mobile: TestimonialsMobileSettings
  animation: TestimonialsAnimationSettings
}

export interface FaqItemConfig {
  id: string
  number: string
  question: string
  answer: string
  category: PortfolioServiceSlug | 'general' | string
  displayOrder: number
  visible: boolean
  enabled: boolean
  isDraft?: boolean
}

export interface FaqSectionContent {
  showHeading: boolean
  showDescription: boolean
  showQuestionNumbers: boolean
  showCtaBlock: boolean
  headingLine1: string
  headingHighlight: string
  description: string
  ctaStatement: string
  ctaLabel: string
  ctaHref: string
  ctaKind: 'modal' | 'anchor' | 'route' | 'external'
  allowMultipleOpen: boolean
  defaultOpenIndex: number | null
  emptyFallbackHeadline: string
  emptyFallbackBody: string
  sourceMode: 'inline' | 'collection'
  selectedFaqIds: string[]
  faqs: FaqItemConfig[]
}

export interface FaqDesignSettings extends SectionDesignSettings {
  highlightColor: ColorValue
  descriptionColor: ColorValue
  dividerColor: ColorValue
  closedQuestionColor: ColorValue
  closedNumberColor: ColorValue
  closedControlBgColor: ColorValue
  closedIconColor: ColorValue
  openQuestionColor: ColorValue
  openNumberColor: ColorValue
  openControlBgColor: ColorValue
  openIconColor: ColorValue
  answerColor: ColorValue
  showGeometricAccents: boolean
  accentVisibility: {
    triangle: boolean
    circle: boolean
    semicircle: boolean
    square: boolean
  }
}

export interface FaqDesktopSettings extends ResponsiveSectionSettings {
  stickyLeftColumn: boolean
  leftColumnWidthPct: number
  columnGapPx: number
  headingSizePx: number
  headingLineHeight: number
  headingAlign: TextAlignOption
  questionSizePx: number
  answerSizePx: number
  numberSizePx: number
  rowPaddingY: number
  controlDiameterPx: number
  artworkSizePx: number
}

export interface FaqMobileSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  headingLineHeight: number
  headingAlign: TextAlignOption
  questionSizePx: number
  answerSizePx: number
  numberSizePx: number
  rowPaddingY: number
  controlDiameterPx: number
  contentGapPx: number
  artworkSizePx: number
  ctaPlacement: 'bottom' | 'below-heading'
}

export interface FaqAnimationSettings extends SectionAnimationSettings {
  enableEntrance: boolean
  enableAccordionAnimation: boolean
  accordionDurationSec: number
  iconMorphDurationSec: number
  enableGeometricAnimation: boolean
}

export interface FaqSectionConfig {
  id: string
  type: 'faq'
  visible: boolean
  displayOrder: number
  content: FaqSectionContent
  design: FaqDesignSettings
  desktop: FaqDesktopSettings
  mobile: FaqMobileSettings
  animation: FaqAnimationSettings
}

export interface ContactDetailItem extends RepeatableItemBase {
  label: string
  value: string
  href: string
  iconName: 'mail' | 'phone' | 'map-pin' | 'clock' | 'globe' | 'message-circle'
}

export interface ContactServiceOption extends RepeatableItemBase {
  slug: PortfolioServiceSlug | 'not-sure' | string
  label: string
  isFallbackOption: boolean
  preselected: boolean
}

export interface ContactSelectionOption extends RepeatableItemBase {
  label: string
  value: string
  isDraftProposal?: boolean
}

export type ContactFieldType =
  | 'text'
  | 'email'
  | 'tel'
  | 'url'
  | 'textarea'
  | 'single-select'
  | 'multi-select'
  | 'checkbox'
  | 'select'
  | 'file'

export interface ContactFormFieldConfig extends RepeatableItemBase {
  name: string
  type: ContactFieldType
  label: string
  placeholder: string
  helpText: string
  required: boolean
  defaultValue: string
  maxLength: number | null
  autoComplete: string
  desktopWidth: 'half' | 'full'
  mobileWidth: 'half' | 'full'
  visible: boolean
  options?: ContactSelectionOption[]
}

export type ContactMobileBlockKey = 'heading' | 'artwork' | 'form' | 'contact_info'

export type ProjectEnquiryPipelineStatus =
  | 'new'
  | 'contacted'
  | 'in_discussion'
  | 'proposal_sent'
  | 'accepted'
  | 'closed'

export interface ContactCtaSectionContent {
  showHeading: boolean
  showDescription: boolean
  showSupportingStatement: boolean
  headingLine1: string
  headingLine2: string
  headingHighlight: string
  description: string
  supportingStatement: string
  showServiceSelection?: boolean
  serviceSelectionMode?: 'select' | 'pills'
  serviceSelectPlaceholder?: string
  serviceGroupHeading: string
  requireAtLeastOneService: boolean
  serviceOptions: ContactServiceOption[]
  detailsGroupHeading: string
  enableCountryCodeHint: boolean
  fields: ContactFormFieldConfig[]
  showBudgetGroup: boolean
  budgetRequired: boolean
  budgetGroupHeading: string
  budgetNote: string
  budgetCurrencySymbol: string
  budgetOptions: ContactSelectionOption[]
  showTimelineGroup: boolean
  timelineRequired: boolean
  timelineGroupHeading: string
  timelineOptions: ContactSelectionOption[]
  descriptionGroupHeading: string
  descriptionLabel: string
  descriptionPlaceholder: string
  descriptionRequired: boolean
  descriptionMinLength: number
  descriptionMaxLength: number
  showCharCounter: boolean
  showAttachmentsGroup: boolean
  attachmentsHeading: string
  maxAttachments: number
  maxAttachmentBytes: number
  allowedFileExtensions: string[]
  privacyNotice: string
  privacyPolicyLabel: string
  privacyPolicyUrl: string | null
  showConsentCheckbox: boolean
  consentLabel: string
  consentRequired: boolean
  submitButtonText: string
  loadingButtonText: string
  successHeadline: string
  successMessage: string
  errorMessage: string
  missingBackendNotice: string
  enableEnquiryForm: boolean
  enableBriefDownloadFallback: boolean
  showContactInfo: boolean
  contactDetails: ContactDetailItem[]
  socialLinks: Array<RepeatableItemBase & { label: string; href: string }>
}

export interface ContactEnquiryDesignSettings extends SectionDesignSettings {
  highlightColor: ColorValue
  descriptionColor: ColorValue
  dividerColor: ColorValue
  inputBgColor: ColorValue
  inputTextColor: ColorValue
  inputBorderColor: ColorValue
  inputFocusColor: ColorValue
  placeholderColor: ColorValue
  selectedPillBgColor: ColorValue
  selectedPillTextColor: ColorValue
  showArtworkCanvas: boolean
  showGeometricAccents: boolean
  accentVisibility: {
    triangle: boolean
    circle: boolean
    semicircle: boolean
    square: boolean
  }
  allowSimulatedPreviewInDev: boolean
}

export interface ContactEnquiryDesktopSettings extends ResponsiveSectionSettings {
  stickyLeftColumn: boolean
  leftColumnWidthPct: number
  columnGapPx: number
  headingSizePx: number
  headingLineHeight: number
  headingAlign: TextAlignOption
  descriptionSizePx: number
  groupHeadingSizePx: number
  fieldFontSizePx: number
  fieldHeightPx: number
  textareaHeightPx: number
  submitButtonHeightPx: number
  groupSpacingPx: number
  fieldSpacingPx: number
  artworkSizePx: number
}

export interface ContactEnquiryMobileSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  headingLineHeight: number
  headingAlign: TextAlignOption
  descriptionSizePx: number
  groupHeadingSizePx: number
  fieldFontSizePx: number
  fieldHeightPx: number
  textareaHeightPx: number
  submitButtonHeightPx: number
  groupSpacingPx: number
  fieldSpacingPx: number
  pillPaddingY: number
  pillPaddingX: number
  showArtwork: boolean
  artworkSizePx: number
  blockOrder: ContactMobileBlockKey[]
}

export interface ContactEnquiryAnimationSettings extends SectionAnimationSettings {
  enableEntrance: boolean
  headingDurationSec: number
  formStaggerSec: number
  enableGradientAnimation: boolean
  gradientSpeedSec: number
  enableGeometricAnimation: boolean
  geometricRotationIntensity: number
  enablePointerParallax: boolean
  pointerIntensityPx: number
  enableServiceSparkle: boolean
  enableInputFocusAnimation: boolean
  enableMagneticSubmit: boolean
  enableSuccessAnimation: boolean
}

export interface ContactEnquirySectionConfig {
  id: string
  type: 'contact_cta'
  visible: boolean
  displayOrder: number
  content: ContactCtaSectionContent
  design: ContactEnquiryDesignSettings
  desktop: ContactEnquiryDesktopSettings
  mobile: ContactEnquiryMobileSettings
  animation: ContactEnquiryAnimationSettings
}

export interface FooterSectionContent {
  headline: string
  cta: LinkTarget
  copyrightText: string
  showBackToTop: boolean
  showSocialLinks: boolean
}

export type ShowreelVideoProvider = 'mp4' | 'webm' | 'youtube' | 'vimeo' | 'none'

export interface ShowreelMontageItem {
  id: string
  serviceCategory: PortfolioServiceSlug | string
  title: string
  subtitle?: string
  actionLabel?: string
  mediaType: 'image' | 'video'
  desktopMedia: MediaRef
  mobileMedia: MediaRef | null
  videoUrl?: string | null
  videoProvider?: ShowreelVideoProvider
  durationMs: number
  transitionType: 'crossfade' | 'mask-reveal' | 'slide-horizontal'
  displayOrder: number
  visible: boolean
}

export interface ShowreelSectionContent {
  showHeading: boolean
  showDescription: boolean
  showVideo: boolean
  headingLine1: string
  headingHighlight: string
  description: string
  playButtonLabel: string
  desktopPoster: MediaRef
  mobilePoster: MediaRef | null
  desktopPreviewVideo: MediaRef | null
  mobilePreviewVideo: MediaRef | null
  fullShowreelUrl: string | null
  videoProvider: ShowreelVideoProvider
  videoTitle: string
  videoDescription: string
  videoDurationLabel: string | null
  captionsUrl: string | null
  captionsLabel: string
  montageMode: boolean
  montageItems: ShowreelMontageItem[]
}

export interface ShowreelDesignSettings extends SectionDesignSettings {
  highlightColor: ColorValue
  descriptionColor: ColorValue
  playButtonBgColor: ColorValue
  playIconColor: ColorValue
  overlayColor: ColorValue
  overlayOpacity: number
  showGeometricAccents: boolean
  accentVisibility: {
    triangle: boolean
    circle: boolean
    semicircle: boolean
    square: boolean
  }
}

export interface ShowreelDesktopSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  headingLineHeight: number
  headingLetterSpacingEm: number
  headingGapPx: number
  initialWidthPct: number
  expandedWidthPct: number
  aspectRatio: '16/9' | '21/9'
  borderRadiusPx: number
  playButtonSizePx: number
  mediaObjectPosition: string
}

export interface ShowreelMobileSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  headingLineHeight: number
  descSizePx: number
  headingGapPx: number
  aspectRatio: '16/9' | '4/3'
  borderRadiusPx: number
  playButtonSizePx: number
  mediaObjectPosition: string
  previewVisible: boolean
}

export interface ShowreelAnimationSettings extends SectionAnimationSettings {
  enableHeadingAnimation: boolean
  enableVideoExpansion: boolean
  entranceDurationSec: number
  scrollDistanceVh: number
  scrubIntensity: number
  initialMediaScale: number
  finalMediaScale: number
  enableMagneticPlay: boolean
  magneticIntensityPx: number
  enableGeometricAnimation: boolean
  enablePreviewAutoplay: boolean
  montageTransitionMs: number
  modalTransitionMs: number
}

export interface ShowreelSectionConfig {
  id: string
  type: 'showreel'
  visible: boolean
  displayOrder: number
  content: ShowreelSectionContent
  design: ShowreelDesignSettings
  desktop: ShowreelDesktopSettings
  mobile: ShowreelMobileSettings
  animation: ShowreelAnimationSettings
}

export type ImpactAnimationMode = 'count-up' | 'rolling' | 'fade' | 'static'

export type ImpactArtworkKind =
  | 'triangle'
  | 'circle'
  | 'semicircle'
  | 'square'
  | 'custom'

export interface ImpactStatisticItem {
  id: string
  verified: boolean
  showNumericValue: boolean
  numericValue: number | null
  startValue: number
  prefix: string
  suffix: string
  decimals: number
  padDigits: number
  compactFormat: boolean
  label: string
  description: string
  qualitativeTitle: string
  qualitativeDescription: string
  artworkKind: ImpactArtworkKind
  artworkColor: ColorValue
  customArtwork: MediaRef | null
  artworkAlt: string
  backgroundColor: ColorValue
  textColor: ColorValue
  desktopSpan: 5 | 6 | 7 | 12
  mobileSpan: 1 | 2
  animationMode: ImpactAnimationMode
  animationDurationSec: number
  displayOrder: number
  visible: boolean
}

export interface ResultsImpactSectionContent {
  showHeading: boolean
  showDescription: boolean
  headingLine1: string
  headingHighlight: string
  description: string
  fallbackHeadline: string
  fallbackBody: string
  statistics: ImpactStatisticItem[]
}

export interface ResultsImpactDesignSettings extends SectionDesignSettings {
  highlightColor: ColorValue
  descriptionColor: ColorValue
  showGeometricAccents: boolean
}

export interface ResultsImpactDesktopSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  numberSizePx: number
  labelSizePx: number
  cardMinHeightPx: number
  cardPaddingPx: number
  cardGapPx: number
  borderRadiusPx: number
  artworkSizePx: number
}

export interface ResultsImpactMobileSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  numberSizePx: number
  labelSizePx: number
  cardMinHeightPx: number
  cardPaddingPx: number
  cardGapPx: number
  borderRadiusPx: number
  artworkSizePx: number
  showArtwork: boolean
}

export interface ResultsImpactAnimationSettings extends SectionAnimationSettings {
  enableEntrance: boolean
  enableCounterAnimation: boolean
  counterStartValue: number
  counterDurationSec: number
  counterEase: 'power2.out' | 'power3.out' | 'expo.out'
  replayOnScroll: boolean
  enableGeometricAnimation: boolean
  geometricRotationIntensity: number
  enableHoverAnimation: boolean
  hoverScaleIntensity: number
}

export interface ResultsImpactSectionConfig {
  id: string
  type: 'results_impact'
  visible: boolean
  displayOrder: number
  content: ResultsImpactSectionContent
  design: ResultsImpactDesignSettings
  desktop: ResultsImpactDesktopSettings
  mobile: ResultsImpactMobileSettings
  animation: ResultsImpactAnimationSettings
}

export type AboutMobileBlockKey =
  | 'heading'
  | 'statement'
  | 'images'
  | 'description'
  | 'disciplines'
  | 'cta'

export interface AboutHeadingLine extends RepeatableItemBase {
  text: string
  isHighlighted: boolean
  breakBeforeDesktop: boolean
  breakBeforeMobile: boolean
}

export interface AboutContentBlock extends RepeatableItemBase {
  role: 'statement' | 'paragraph'
  text: string
  highlightPhrases: string[]
}

export interface AboutDisciplineItem extends RepeatableItemBase {
  number: string
  name: string
}

export type AboutAccentShapeKind = 'triangle' | 'circle' | 'semicircle' | 'square'

export interface AboutGeometricAccentItem extends RepeatableItemBase {
  kind: AboutAccentShapeKind
  color: ColorValue
  placement: 'top-right' | 'media-corner' | 'statement-edge' | 'bottom-right'
}

export interface AboutImageConfig {
  enabled: boolean
  desktop: MediaRef | null
  mobile: MediaRef | null
  objectPosition: string
  isPlaceholder?: boolean
}

export interface AboutCtaConfig {
  enabled: boolean
  label: string
  href: string
  kind: 'anchor' | 'route' | 'external' | 'modal'
  openInNewTab?: boolean
}

export interface AboutUsSectionContent {
  showHeading: boolean
  headingLines: AboutHeadingLine[]
  showPrimaryStatement: boolean
  primaryStatement: string
  contentBlocks: AboutContentBlock[]
  showDisciplinesBlock: boolean
  disciplinesCountOverride: string | null
  supportingStatement: string
  showDisciplinesList: boolean
  disciplines: AboutDisciplineItem[]
  primaryImage: AboutImageConfig
  secondaryImage: AboutImageConfig
  primaryCta: AboutCtaConfig
  secondaryCta: AboutCtaConfig
  geometricAccents: AboutGeometricAccentItem[]
}

export interface AboutUsDesignSettings extends SectionDesignSettings {
  highlightColor: ColorValue
  mutedTextColor: ColorValue
  secondaryBgColor: ColorValue
  imageFrameBgColor: ColorValue
  showGeometricAccents: boolean
  accentVisibility: {
    triangle: boolean
    circle: boolean
    semicircle: boolean
    square: boolean
  }
}

export interface AboutUsDesktopSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  headingLineHeight: number
  headingAlign: TextAlignOption
  statementSizePx: number
  descriptionSizePx: number
  disciplinesNumberSizePx: number
  contentGapPx: number
  imageLayout: 'media-left' | 'media-right'
  showSecondaryImage: boolean
  secondaryImageAspectRatio: AspectRatioPreset
  artworkSizePx: number
}

export interface AboutUsMobileSettings extends ResponsiveSectionSettings {
  headingSizePx: number
  headingLineHeight: number
  headingAlign: TextAlignOption
  statementSizePx: number
  descriptionSizePx: number
  disciplinesNumberSizePx: number
  contentGapPx: number
  showSecondaryImage: boolean
  secondaryImageAspectRatio: AspectRatioPreset
  artworkSizePx: number
  blockOrder: AboutMobileBlockKey[]
}

export interface AboutUsAnimationSettings extends SectionAnimationSettings {
  enableHeadingReveal: boolean
  headingEntranceDurationSec: number
  enableScrollTextHighlight: boolean
  textRevealScrub: number
  enableImageMaskReveal: boolean
  imageMaskDurationMs: number
  imageMaskStaggerMs: number
  enableParallax: boolean
  primaryParallaxPx: number
  secondaryParallaxPx: number
  enableGeometricAnimation: boolean
  enableNumberAnimation: boolean
  enableMagneticCta: boolean
  magneticIntensityPx: number
}

export interface AboutUsSectionConfig {
  id: string
  type: 'about_us'
  visible: boolean
  displayOrder: number
  content: AboutUsSectionContent
  design: AboutUsDesignSettings
  desktop: AboutUsDesktopSettings
  mobile: AboutUsMobileSettings
  animation: AboutUsAnimationSettings
}

export interface SectionContentByType {
  hero: HeroSectionContent
  marquee_band: MarqueeBandSectionContent
  trusted_brands: TrustedBrandsSectionContent
  services: ServicesSectionContent
  portfolio: PortfolioSectionContent
  about_approach: AboutApproachSectionContent
  showreel: ShowreelSectionContent
  results_impact: ResultsImpactSectionContent
  about_us: AboutUsSectionContent
  testimonials: TestimonialsSectionContent
  faq: FaqSectionContent
  contact_cta: ContactCtaSectionContent
  footer: FooterSectionContent
}

export type SectionConfig<TType extends SectionType = SectionType> =
  [TType] extends ['trusted_brands']
    ? Pick<TrustedBrandsSectionConfig, 'content' | 'design' | 'desktop' | 'mobile' | 'animation'>
    : [TType] extends ['portfolio']
      ? Pick<SelectedWorkSectionConfig, 'content' | 'design' | 'desktop' | 'mobile' | 'animation'>
      : [TType] extends ['services']
        ? Pick<ServicesSectionConfig, 'content' | 'design' | 'desktop' | 'mobile' | 'animation'>
        : [TType] extends ['marquee_band']
          ? Pick<
              TypographyMarqueeSectionConfig,
              'content' | 'design' | 'desktop' | 'mobile' | 'animation'
            >
          : [TType] extends ['about_approach']
            ? Pick<
                OurApproachSectionConfig,
                'content' | 'design' | 'desktop' | 'mobile' | 'animation'
              >
            : [TType] extends ['showreel']
              ? Pick<ShowreelSectionConfig, 'content' | 'design' | 'desktop' | 'mobile' | 'animation'>
              : [TType] extends ['results_impact']
                ? Pick<
                    ResultsImpactSectionConfig,
                    'content' | 'design' | 'desktop' | 'mobile' | 'animation'
                  >
                : [TType] extends ['about_us']
                  ? Pick<
                      AboutUsSectionConfig,
                      'content' | 'design' | 'desktop' | 'mobile' | 'animation'
                    >
                  : [TType] extends ['testimonials']
                    ? Pick<
                        TestimonialsSectionConfig,
                        'content' | 'design' | 'desktop' | 'mobile' | 'animation'
                      >
                    : [TType] extends ['faq']
                      ? Pick<
                          FaqSectionConfig,
                          'content' | 'design' | 'desktop' | 'mobile' | 'animation'
                        >
                      : [TType] extends ['contact_cta']
                        ? Pick<
                            ContactEnquirySectionConfig,
                            'content' | 'design' | 'desktop' | 'mobile' | 'animation'
                          >
                        : {
                      content: SectionContentByType[TType]
                      design: SectionDesignSettings
                      desktop: ResponsiveSectionSettings
                      mobile: ResponsiveSectionSettings
                      animation: SectionAnimationSettings
                    }

export interface PageSectionRecord<TType extends SectionType = SectionType> {
  id: string
  pageId: string
  sectionKey: string
  type: TType
  label: string
  displayOrder: number
  isEnabled: boolean
  config: SectionConfig<TType>
  version: number
  createdAt: string
  updatedAt: string
}

export type AnyPageSectionRecord = {
  [K in SectionType]: PageSectionRecord<K>
}[SectionType]

/* -------------------------------------------------------------------------- */
/* Global Settings, Navigation, Auth & Collection Records                     */
/* -------------------------------------------------------------------------- */

export type AdminRole = 'super_admin' | 'editor'

export interface AdminProfile {
  id: string
  email: string
  fullName: string | null
  role: AdminRole
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface WebsitePageRecord {
  id: string
  slug: string
  title: string
  isHome: boolean
  isPublished: boolean
  createdAt: string
  updatedAt: string
}

export interface GlobalThemeSettings {
  id: string
  studioName: string
  logoLight: MediaRef
  logoDark: MediaRef | null
  favicon: MediaRef | null
  palette: Record<BrandColorToken, `#${string}`>
  displayFont: string
  bodyFont: string
  containerMaxWidthPx: number
  contactEmail: string | null
  socialProfiles: Array<RepeatableItemBase & { label: string; href: string; iconName?: string }>
  updatedAt: string
}

export interface SeoSettings {
  id: string
  pageId: string | null
  metaTitle: string
  metaDescription: string
  canonicalUrl: string | null
  ogTitle: string
  ogDescription: string
  ogImage: MediaRef | null
  robotsIndex: boolean
  updatedAt: string
}

export interface NavigationItem {
  id: string
  menuId: string
  label: string
  targetType: 'anchor' | 'route' | 'external' | 'modal'
  href: string
  displayOrder: number
  isVisible: boolean
  openInNewTab: boolean
}

export interface NavigationMenu {
  id: string
  key: 'header_main' | 'footer_links'
  title: string
  ctaLabel: string
  ctaTarget: LinkTarget
  items: NavigationItem[]
}

export type MediaAssetKind = 'image' | 'logo' | 'video'

export interface MediaAssetRecord {
  id: string
  bucket: string
  storagePath: string
  publicUrl: string
  fileName: string
  kind: MediaAssetKind
  mimeType: string
  sizeBytes: number
  width: number | null
  height: number | null
  durationSec: number | null
  altText: string
  uploadedBy: string | null
  createdAt: string
  updatedAt: string
}

export interface PortfolioProjectRecord {
  id: string
  title: string
  slug: string
  clientName: string
  category: string
  description: string
  deliverables: string[]
  coverImage: MediaRef
  mobileCoverImage: MediaRef | null
  gallery: MediaRef[]
  mediaType: 'image' | 'video'
  video: MediaRef | null
  videoThumbnail: MediaRef | null
  mediaAspectRatio: PortfolioAspectRatio
  externalUrl: string | null
  isFeatured: boolean
  displayOrder: number
  isPublished: boolean
  isPlaceholder?: boolean
  createdAt: string
  updatedAt: string
}

export interface ServiceRecord {
  id: string
  name: string
  slug: string
  shortDescription: string
  detailedContent: string
  deliverables: string[]
  iconName: string
  artworkImage: MediaRef | null
  coverImage: MediaRef | null
  ctaLabel: string
  ctaHref: string
  displayOrder: number
  isPublished: boolean
  createdAt: string
  updatedAt: string
}

export interface ClientBrandRecord {
  id: string
  name: string
  logo: MediaRef
  altText: string
  websiteUrl: string | null
  displayOrder: number
  isVisible: boolean
  createdAt: string
  updatedAt: string
}

export interface TestimonialRecord {
  id: string
  clientName: string
  designation: string
  company: string
  portrait: MediaRef | null
  reviewContent: string
  videoTestimonial: MediaRef | null
  displayOrder: number
  isVisible: boolean
  createdAt: string
  updatedAt: string
}

export interface FaqRecord {
  id: string
  question: string
  answer: string
  category: string | null
  displayOrder: number
  isVisible: boolean
  createdAt: string
  updatedAt: string
}

export type EnquiryStatus = 'new' | 'reviewed' | 'replied' | 'archived'

export interface ContactEnquiryRecord {
  id: string
  senderName: string
  senderEmail: string
  phoneNumber?: string | null
  companyName?: string | null
  serviceInterest: string
  estimatedBudget?: string | null
  projectOverview: string
  sourceSection: string
  status: EnquiryStatus
  adminNotes: string | null
  createdAt: string
  updatedAt: string
}

export interface SectionRevisionRecord {
  id: string
  sectionId: string
  version: number
  configSnapshot: SectionConfig
  publishedBy: string | null
  note: string | null
  createdAt: string
}

export interface PublishedSiteSnapshot {
  revisionId: string
  version: number
  page: WebsitePageRecord
  theme: GlobalThemeSettings
  seo: SeoSettings
  headerMenu: NavigationMenu
  sections: AnyPageSectionRecord[]
  publishedAt: string
}
