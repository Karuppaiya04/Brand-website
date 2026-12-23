import { assets } from '../assets'
import { hero } from '../config/hero'
import { destinations, socialProfiles } from '../config/navigation'
import { aboutUsConfig } from '../config/sections/aboutUs.config'
import { contactEnquiryConfig } from '../config/sections/contactEnquiry.config'
import { faqConfig } from '../config/sections/faq.config'
import { footerConfig, type FooterConfig } from '../config/sections/footer.config'
import { ourApproachConfig } from '../config/sections/ourApproach.config'
import { resultsImpactConfig } from '../config/sections/resultsImpact.config'
import { selectedWorkConfig } from '../config/sections/selectedWork.config'
import { servicesConfig } from '../config/sections/services.config'
import { showreelConfig } from '../config/sections/showreel.config'
import { testimonialsConfig } from '../config/sections/testimonials.config'
import { trustedBrandsConfig } from '../config/sections/trustedBrands.config'
import { typographyMarqueeConfig } from '../config/sections/typographyMarquee.config'
import { site } from '../config/site'
import type {
  AnyPageSectionRecord,
  ContactEnquiryRecord,
  GlobalThemeSettings,
  MediaAssetRecord,
  NavigationMenu,
  PageSectionRecord,
  PublishedSiteSnapshot,
  SectionConfig,
  SectionType,
  SeoSettings,
  WebsitePageRecord,
} from '../types/cms'

const BASE_TIME = '2026-12-22T00:00:00.000Z'

export const defaultHeroSectionConfig: SectionConfig<'hero'> = {
  content: {
    eyebrow: hero.eyebrow,
    headlineLines: hero.headline.map((text, index) => ({
      text,
      emphasized: index === 2,
    })),
    description: hero.description,
    primaryCta: {
      label: hero.primary,
      href: '#contact',
      kind: 'anchor',
      openInNewTab: false,
    },
    secondaryCtaLabel: hero.secondary,
    showreelVideo: hero.video
      ? {
          mediaId: 'seed-video-hero-preview',
          url: hero.video,
          alt: hero.videoTitle,
          mimeType: 'video/mp4',
        }
      : null,
    showreelTitle: hero.videoTitle,
    heroPortrait: {
      mediaId: 'seed-img-camera-desktop',
      url: hero.camera,
      alt: 'Creative studio workstation featuring branding books, video editing monitor, cinema camera and graphic design tablet',
      width: 1254,
      height: 1254,
      mimeType: 'image/webp',
    },
    heroPortraitMobile: {
      mediaId: 'seed-img-camera-mobile',
      url: hero.cameraSmall,
      alt: 'Creative studio workstation featuring branding books, video editing monitor, cinema camera and graphic design tablet',
      width: 720,
      height: 720,
      mimeType: 'image/webp',
    },
    floatingChips: [
      {
        id: 'hero-chip-video',
        label: 'Video Editing',
        iconName: 'clapperboard',
        position: 'top-left',
        depth: 23,
        enabled: true,
        order: 0,
      },
      {
        id: 'hero-chip-design',
        label: 'Graphic Design',
        iconName: 'pen-tool',
        position: 'bottom-right',
        depth: -28,
        enabled: true,
        order: 1,
      },
    ],
    bottomTickerServices: [...hero.services],
    badgeRingText: 'BRANDING • CONTENT • DESIGN • MEDIA • ',
    showScrollCue: false,
  },
  design: {
    visible: true,
    backgroundColor: { kind: 'token', token: 'deep' },
    gradientPreset: 'brand',
    headingColor: { kind: 'token', token: 'white' },
    bodyColor: { kind: 'token', token: 'lavender' },
    accentColor: { kind: 'token', token: 'lime' },
    buttonBgColor: { kind: 'token', token: 'lime' },
    buttonTextColor: { kind: 'token', token: 'ink' },
    borderColor: { kind: 'hex', value: '#FFFFFF24' },
    headingWeight: 700,
    bodyWeight: 500,
    textAlign: 'left',
    maxWidth: 'studio',
    cardSpacingPx: 24,
    borderRadiusPx: 16,
    imageAspectRatio: '1/1',
    columnCount: 2,
  },
  desktop: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 18,
    paddingX: 0,
    paddingTop: 100,
    paddingBottom: 48,
    columns: 2,
    imagePosition: 'right',
    imageAspectRatio: '1/1',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 24,
    animationIntensity: 'standard',
  },
  mobile: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 15,
    paddingX: 16,
    paddingTop: 84,
    paddingBottom: 28,
    columns: 1,
    imagePosition: 'bottom',
    imageAspectRatio: '1/1',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 16,
    animationIntensity: 'subtle',
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    entrancePreset: 'mask-reveal',
    durationSec: 0.9,
    delaySec: 0,
    staggerSec: 0.08,
    parallaxIntensity: 12,
    scrollIntensity: 1,
    marqueeSpeedSec: 24,
    marqueeDirection: 'left',
    carouselAutoplay: false,
    carouselIntervalMs: 5000,
    hoverEffect: 'magnetic',
  },
}

function makeRecord<TType extends SectionType>(
  id: string,
  sectionKey: string,
  type: TType,
  label: string,
  displayOrder: number,
  config: SectionConfig<TType>,
  isEnabled = true,
): PageSectionRecord<TType> {
  return {
    id,
    pageId: 'page-home',
    sectionKey,
    type,
    label,
    displayOrder,
    isEnabled,
    config,
    version: 1,
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
  }
}

export const defaultWebsitePage: WebsitePageRecord = {
  id: 'page-home',
  slug: 'home',
  title: 'Homepage',
  isHome: true,
  isPublished: true,
  createdAt: BASE_TIME,
  updatedAt: BASE_TIME,
}

export const defaultGlobalTheme: GlobalThemeSettings = {
  id: 'theme-default',
  studioName: site.name,
  logoLight: {
    mediaId: 'seed-brand-logo',
    url: assets.brand.logo,
    alt: site.name,
    width: 420,
    height: 219,
    mimeType: 'image/png',
  },
  logoDark: null,
  favicon: {
    mediaId: null,
    url: site.favicon,
    alt: 'Studio mark',
    mimeType: 'image/png',
  },
  palette: {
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
  },
  displayFont: 'Satoshi',
  bodyFont: 'Satoshi',
  containerMaxWidthPx: 1600,
  contactEmail: site.contactEmail,
  socialProfiles: socialProfiles.map((p, idx) => ({
    id: `social-${idx}`,
    label: p.label,
    href: p.href,
    enabled: true,
    order: idx,
  })),
  updatedAt: BASE_TIME,
}

export const defaultSeoSettings: SeoSettings = {
  id: 'seo-home',
  pageId: 'page-home',
  metaTitle: site.title,
  metaDescription: site.description,
  canonicalUrl: site.canonicalUrl,
  ogTitle: site.title,
  ogDescription: site.description,
  ogImage: null,
  robotsIndex: true,
  updatedAt: BASE_TIME,
}

export const defaultHeaderMenu: NavigationMenu = {
  id: 'menu-header-main',
  key: 'header_main',
  title: 'Main Header Navigation',
  ctaLabel: 'Let’s Create',
  ctaTarget: {
    label: 'Let’s Create',
    href: '#contact',
    kind: 'anchor',
    openInNewTab: false,
  },
  items: destinations.map((label, idx) => ({
    id: `nav-${label.toLowerCase()}`,
    menuId: 'menu-header-main',
    label,
    targetType: 'anchor',
    href: `#${label.toLowerCase()}`,
    displayOrder: idx,
    isVisible: true,
    openInNewTab: false,
  })),
}

export const defaultPageSections: AnyPageSectionRecord[] = [
  makeRecord('sec-hero', 'home', 'hero', 'Hero Section', 0, defaultHeroSectionConfig, true),
  makeRecord(
    'sec-brands',
    'trusted-brands',
    'trusted_brands',
    'Trusted Brands Marquee',
    1,
    {
      content: trustedBrandsConfig.content,
      design: trustedBrandsConfig.design,
      desktop: trustedBrandsConfig.desktop,
      mobile: trustedBrandsConfig.mobile,
      animation: trustedBrandsConfig.animation,
    },
    trustedBrandsConfig.visible,
  ),
  makeRecord(
    'sec-work',
    'work',
    'portfolio',
    'Selected Work & Portfolio',
    2,
    {
      content: selectedWorkConfig.content,
      design: selectedWorkConfig.design,
      desktop: selectedWorkConfig.desktop,
      mobile: selectedWorkConfig.mobile,
      animation: selectedWorkConfig.animation,
    },
    selectedWorkConfig.visible,
  ),
  makeRecord(
    'sec-services',
    'services',
    'services',
    'Our Services (3D Cards)',
    3,
    {
      content: servicesConfig.content,
      design: servicesConfig.design,
      desktop: servicesConfig.desktop,
      mobile: servicesConfig.mobile,
      animation: servicesConfig.animation,
    },
    servicesConfig.visible,
  ),
  makeRecord(
    'sec-marquee',
    'disciplines-marquee',
    'marquee_band',
    'Kinetic Typography Marquee',
    4,
    {
      content: typographyMarqueeConfig.content,
      design: typographyMarqueeConfig.design,
      desktop: typographyMarqueeConfig.desktop,
      mobile: typographyMarqueeConfig.mobile,
      animation: typographyMarqueeConfig.animation,
    },
    typographyMarqueeConfig.visible,
  ),
  makeRecord(
    'sec-approach',
    'process',
    'about_approach',
    'Our Approach (Scroll Cards)',
    5,
    {
      content: ourApproachConfig.content,
      design: ourApproachConfig.design,
      desktop: ourApproachConfig.desktop,
      mobile: ourApproachConfig.mobile,
      animation: ourApproachConfig.animation,
    },
    ourApproachConfig.visible,
  ),
  makeRecord(
    'sec-showreel',
    'showreel',
    'showreel',
    'Studio Showreel',
    6,
    {
      content: showreelConfig.content,
      design: showreelConfig.design,
      desktop: showreelConfig.desktop,
      mobile: showreelConfig.mobile,
      animation: showreelConfig.animation,
    },
    showreelConfig.visible,
  ),
  makeRecord(
    'sec-results',
    'results-impact',
    'results_impact',
    'Results & Impact',
    7,
    {
      content: resultsImpactConfig.content,
      design: resultsImpactConfig.design,
      desktop: resultsImpactConfig.desktop,
      mobile: resultsImpactConfig.mobile,
      animation: resultsImpactConfig.animation,
    },
    resultsImpactConfig.visible,
  ),
  makeRecord(
    'sec-about',
    'about',
    'about_us',
    'About Us',
    8,
    {
      content: aboutUsConfig.content,
      design: aboutUsConfig.design,
      desktop: aboutUsConfig.desktop,
      mobile: aboutUsConfig.mobile,
      animation: aboutUsConfig.animation,
    },
    aboutUsConfig.visible,
  ),
  makeRecord(
    'sec-testimonials',
    'testimonials',
    'testimonials',
    'Testimonials',
    9,
    {
      content: testimonialsConfig.content,
      design: testimonialsConfig.design,
      desktop: testimonialsConfig.desktop,
      mobile: testimonialsConfig.mobile,
      animation: testimonialsConfig.animation,
    },
    testimonialsConfig.visible,
  ),
  makeRecord(
    'sec-faq',
    'faq',
    'faq',
    'FAQ Accordion',
    10,
    {
      content: faqConfig.content,
      design: faqConfig.design,
      desktop: faqConfig.desktop,
      mobile: faqConfig.mobile,
      animation: faqConfig.animation,
    },
    faqConfig.visible,
  ),
  makeRecord(
    'sec-contact',
    'contact',
    'contact_cta',
    'Contact & Enquiry Form',
    11,
    {
      content: contactEnquiryConfig.content,
      design: contactEnquiryConfig.design,
      desktop: contactEnquiryConfig.desktop,
      mobile: contactEnquiryConfig.mobile,
      animation: contactEnquiryConfig.animation,
    },
    contactEnquiryConfig.visible,
  ),
]

export const defaultMediaAssets: MediaAssetRecord[] = [
  {
    id: 'seed-brand-logo',
    bucket: 'studio-media',
    storagePath: 'seed/ics.png',
    publicUrl: assets.brand.logo,
    fileName: 'ics.png',
    kind: 'logo',
    mimeType: 'image/png',
    sizeBytes: 18400,
    width: 420,
    height: 219,
    durationSec: null,
    altText: 'ICS studio logo',
    uploadedBy: null,
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
  },
  {
    id: 'seed-img-camera-desktop',
    bucket: 'studio-media',
    storagePath: 'seed/hero-workstation-1254.webp',
    publicUrl: hero.camera,
    fileName: 'hero-workstation-1254.webp',
    kind: 'image',
    mimeType: 'image/webp',
    sizeBytes: 124000,
    width: 1254,
    height: 1254,
    durationSec: null,
    altText: 'Creative studio workstation hero visual',
    uploadedBy: null,
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
  },
  {
    id: 'seed-video-hero-preview',
    bucket: 'studio-media',
    storagePath: 'seed/studio-preview.mp4',
    publicUrl: hero.video ?? '',
    fileName: 'studio-preview.mp4',
    kind: 'video',
    mimeType: 'video/mp4',
    sizeBytes: 2400000,
    width: 1920,
    height: 1080,
    durationSec: 12,
    altText: 'ICS studio showreel preview',
    uploadedBy: null,
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
  },
  ...servicesConfig.content.services.map((svc, idx) => ({
    id: `seed-svc-art-${idx}`,
    bucket: 'studio-media',
    storagePath: `seed/services/${svc.slug}.webp`,
    publicUrl: svc.artwork.url,
    fileName: `${svc.slug}.webp`,
    kind: 'image' as const,
    mimeType: 'image/webp',
    sizeBytes: 86000,
    width: 640,
    height: 640,
    durationSec: null,
    altText: svc.artworkAlt,
    uploadedBy: null,
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
  })),
  ...selectedWorkConfig.content.projects.map((proj, idx) => ({
    id: `seed-work-cover-${idx}`,
    bucket: 'studio-media',
    storagePath: `seed/work/${proj.slug}.webp`,
    publicUrl: proj.coverImage.url,
    fileName: `${proj.slug}.webp`,
    kind: 'image' as const,
    mimeType: 'image/webp',
    sizeBytes: 112000,
    width: proj.coverImage.width ?? 1280,
    height: proj.coverImage.height ?? 800,
    durationSec: null,
    altText: proj.coverImage.alt,
    uploadedBy: null,
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
  })),
]

export interface CmsRevisionEntry {
  revisionId: string
  version: number
  note: string
  publishedAt: string
  snapshot: PublishedSiteSnapshot
  footerConfig: FooterConfig
}

export interface CmsWorkspaceState {
  page: WebsitePageRecord
  theme: GlobalThemeSettings
  seo: SeoSettings
  headerMenu: NavigationMenu
  sections: AnyPageSectionRecord[]
  footerConfig: FooterConfig
  mediaAssets: MediaAssetRecord[]
  enquiries: ContactEnquiryRecord[]
  revisions: CmsRevisionEntry[]
  hasUnpublishedChanges: boolean
  lastSavedAt: string
  publishedVersion: number
}

export function createInitialWorkspaceState(): CmsWorkspaceState {
  const initialSnapshot: PublishedSiteSnapshot = {
    revisionId: 'rev-initial-v1',
    version: 1,
    page: defaultWebsitePage,
    theme: defaultGlobalTheme,
    seo: defaultSeoSettings,
    headerMenu: defaultHeaderMenu,
    sections: defaultPageSections,
    publishedAt: BASE_TIME,
  }

  return {
    page: defaultWebsitePage,
    theme: defaultGlobalTheme,
    seo: defaultSeoSettings,
    headerMenu: defaultHeaderMenu,
    sections: defaultPageSections,
    footerConfig,
    mediaAssets: defaultMediaAssets,
    enquiries: [],
    revisions: [
      {
        revisionId: initialSnapshot.revisionId,
        version: 1,
        note: 'Initial verified agency build',
        publishedAt: BASE_TIME,
        snapshot: initialSnapshot,
        footerConfig,
      },
    ],
    hasUnpublishedChanges: false,
    lastSavedAt: BASE_TIME,
    publishedVersion: 1,
  }
}

export function createBlankSectionRecord(
  type: SectionType,
  displayOrder: number,
): AnyPageSectionRecord {
  const uid =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : String(Date.now()).slice(-6)
  const template =
    defaultPageSections.find((s) => s.type === type) ?? defaultPageSections[0]
  const cloned = structuredClone(template)
  return {
    ...cloned,
    id: `sec-${type}-${uid}`,
    sectionKey: `${cloned.sectionKey}-${uid}`,
    label: `${cloned.label} (Copy)`,
    displayOrder,
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } as AnyPageSectionRecord
}
