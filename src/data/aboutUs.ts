import primaryDesktopUrl from '../assets/images/about/about-primary.webp'
import primaryMobileUrl from '../assets/images/about/about-primary-mobile.webp'
import secondaryDesktopUrl from '../assets/images/about/about-secondary.webp'
import secondaryMobileUrl from '../assets/images/about/about-secondary-mobile.webp'
import type {
  AboutContentBlock,
  AboutDisciplineItem,
  AboutGeometricAccentItem,
  AboutHeadingLine,
  AboutImageConfig,
} from '../types/cms'

/**
 * Editable placeholder visuals for Phase 11 (About Us).
 * Replaceable through the future Admin Media Library with client-approved studio photography.
 * Zero identifiable stock-model portraits and zero camera-man-centric tropes.
 */
export const defaultAboutPrimaryImage: AboutImageConfig = {
  enabled: true,
  desktop: {
    mediaId: 'placeholder-about-primary-desktop',
    url: primaryDesktopUrl,
    alt: 'Creative studio desk collaboration showing Swiss typography systems, matte-black packaging proofs, Pantone colour swatches, and campaign layouts — replaceable studio placeholder',
    width: 1400,
    height: 1050,
    mimeType: 'image/webp',
  },
  mobile: {
    mediaId: 'placeholder-about-primary-mobile',
    url: primaryMobileUrl,
    alt: 'Creative studio desk collaboration with typography proofs and packaging concepts — replaceable studio placeholder',
    width: 960,
    height: 720,
    mimeType: 'image/webp',
  },
  objectPosition: '50% 48%',
  isPlaceholder: true,
}

export const defaultAboutSecondaryImage: AboutImageConfig = {
  enabled: true,
  desktop: {
    mediaId: 'placeholder-about-secondary-desktop',
    url: secondaryDesktopUrl,
    alt: 'Tactile embossed branding stationery, layered lavender cotton stock, neon lime swatch accent, and defocused colour-grading waveform display — replaceable studio placeholder',
    width: 900,
    height: 1125,
    mimeType: 'image/webp',
  },
  mobile: {
    mediaId: 'placeholder-about-secondary-mobile',
    url: secondaryMobileUrl,
    alt: 'Embossed brand stationery and colour-grading display in studio — replaceable studio placeholder',
    width: 720,
    height: 900,
    mimeType: 'image/webp',
  },
  objectPosition: '50% 50%',
  isPlaceholder: true,
}

export const defaultAboutHeadingLines: AboutHeadingLine[] = [
  {
    id: 'heading-line-1',
    text: "About",
    isHighlighted: false,
    breakBeforeDesktop: false,
    breakBeforeMobile: false,
    enabled: true,
    order: 0,
  },
  {
    id: 'heading-line-2',
    text: "the studio",
    isHighlighted: false,
    breakBeforeDesktop: true,
    breakBeforeMobile: true,
    enabled: false,
    order: 1,
  },
  {
    id: 'heading-line-3',
    text: "ICS.",
    isHighlighted: true,
    breakBeforeDesktop: false,
    breakBeforeMobile: false,
    enabled: true,
    order: 2,
  },
]

/**
 * Editable draft positioning copy for About Us.
 * Intended for client review in Admin CMS; avoids fabricated founding dates, awards, or metrics.
 */
export const defaultAboutContentBlocks: AboutContentBlock[] = [
  {
    id: 'about-block-1',
    role: 'paragraph',
    text: "At ICS, our designers, shoot crew and editors sit at the same table — from your first rough sketch to the final export.",
    highlightPhrases: ['designers, shoot crew and editors'],
    enabled: true,
    order: 0,
  },
  {
    id: 'about-block-2',
    role: 'paragraph',
    text: "Your logo, packaging, reels and social posts naturally match because one team makes everything together.",
    highlightPhrases: ['one team makes everything'],
    enabled: true,
    order: 1,
  },
  {
    id: 'about-block-3',
    role: 'paragraph',
    text: 'No chasing separate freelancers — just clear work, delivered cleanly.',
    highlightPhrases: ['clear work'],
    enabled: false,
    order: 2,
  },
]

export const defaultAboutDisciplines: AboutDisciplineItem[] = [
  { id: 'disc-branding', number: '01', name: 'Branding', enabled: true, order: 0 },
  { id: 'disc-production', number: '02', name: 'Content Production', enabled: true, order: 1 },
  { id: 'disc-video', number: '03', name: 'Video Editing', enabled: true, order: 2 },
  { id: 'disc-graphic', number: '04', name: 'Graphic Designing', enabled: true, order: 3 },
  { id: 'disc-social', number: '05', name: 'Social Media Management', enabled: true, order: 4 },
]

export const defaultAboutGeometricAccents: AboutGeometricAccentItem[] = [
  {
    id: 'about-accent-triangle',
    kind: 'triangle',
    color: { kind: 'token', token: 'lavender' },
    placement: 'top-right',
    enabled: true,
    order: 0,
  },
  {
    id: 'about-accent-circle',
    kind: 'circle',
    color: { kind: 'token', token: 'coral' },
    placement: 'media-corner',
    enabled: true,
    order: 1,
  },
  {
    id: 'about-accent-semicircle',
    kind: 'semicircle',
    color: { kind: 'token', token: 'royal' },
    placement: 'statement-edge',
    enabled: true,
    order: 2,
  },
  {
    id: 'about-accent-square',
    kind: 'square',
    color: { kind: 'token', token: 'lime' },
    placement: 'bottom-right',
    enabled: true,
    order: 3,
  },
]
