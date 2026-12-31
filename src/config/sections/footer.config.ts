import {
  defaultFooterGroups,
  defaultFooterShapes,
  type FooterGroup,
  type FooterLink,
  type FooterShape,
  type FooterSocial,
} from '../../data/footer'

export type { FooterGroup, FooterLink, FooterShape, FooterSocial }

export type FooterAlign = 'left' | 'center' | 'right'
export type FooterFlexAlign = 'flex-start' | 'center' | 'flex-end'

export interface FooterLayoutSettings {
  maxWidth: number
  paddingX: number
  top: number
  bottom: number
  heading: number
  align: FooterAlign
  button: number
  columns: number
  gap: number
  groupTitle: number
  link: number
  linkGap: number
  logoWidth: number
  artworkWidth: number
  artHeight: number
  radius: number
  icon: number
  socialAlign: FooterFlexAlign
  legalAlign: FooterAlign
  shapes: boolean
}

export interface FooterMobileSettings extends FooterLayoutSettings {
  accordion: boolean
  order: string
}

export interface FooterConfig {
  visible: {
    footer: boolean
    cta: boolean
    heading: boolean
    highlight: boolean
    button: boolean
    introduction: boolean
    navigation: boolean
    contact: boolean
    socials: boolean
    artwork: boolean
    logo: boolean
    legal: boolean
    back: boolean
  }
  colors: {
    background: string
    top: string
    middle: string
    bottom: string
    heading: string
    highlight: string
    title: string
    link: string
    hover: string
    muted: string
    border: string
    social: string
    socialHover: string
    legal: string
  }
  content: {
    agency: string
    logo: string
    mobileLogo: string
    artworkLogo: string
    mobileArtworkLogo: string
    logoAlt: string
    wordmark: string
    description: string
    heading: string
    highlight: string
    ctaLabel: string
    destination: string
    groups: FooterGroup[]
    contact: {
      title: string
      email: string
      phone: string
      whatsapp: string
      address: string
      hours: string
      links: FooterLink[]
    }
    socials: FooterSocial[]
    legal: FooterLink[]
    copyright: string
    backLabel: string
  }
  desktop: FooterLayoutSettings
  mobile: FooterMobileSettings
  shapes: FooterShape[]
  animation: {
    entrance: boolean
    mask: boolean
    duration: number
    stagger: number
    curtain: boolean
    curtainDepth: number
    gradient: boolean
    speed: number
    geometric: boolean
    float: number
    rotation: number
    parallax: number
    magneticCTA: boolean
    magneticSocial: boolean
    hover: boolean
    back: boolean
    mobile: boolean
  }
}

export const footerLimits: Record<string, [number, number]> = {
  maxWidth: [960, 1920],
  paddingX: [0, 96],
  top: [20, 140],
  bottom: [12, 100],
  heading: [24, 120],
  button: [40, 130],
  columns: [1, 6],
  gap: [10, 80],
  groupTitle: [13, 28],
  link: [12, 22],
  linkGap: [4, 28],
  logoWidth: [56, 220],
  artworkWidth: [40, 100],
  artHeight: [64, 420],
  radius: [0, 32],
  icon: [32, 60],
  x: [0, 100],
  y: [0, 100],
  size: [2, 24],
  angle: [-180, 180],
  duration: [0.3, 2.2],
  stagger: [0, 0.25],
  curtainDepth: [0, 96],
  speed: [4, 40],
  float: [0, 24],
  rotation: [0, 45],
  parallax: [0, 48],
  width: [0.5, 4],
}

export const footerOptions: Record<string, string[]> = {
  align: ['left', 'center', 'right'],
  legalAlign: ['left', 'center', 'right'],
  socialAlign: ['flex-start', 'center', 'flex-end'],
}

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/
const VALID_ORDER_TOKENS = ['cta', 'intro', 'groups', 'contact', 'art', 'legal']

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

function safeColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  return HEX_COLOR_RE.test(trimmed) ? trimmed : fallback
}

export function safeFooterUrl(raw: string | null | undefined): string {
  if (!raw) return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return trimmed
  if (/^(mailto|tel):/i.test(trimmed)) {
    return trimmed.length > 7 && !/[\r\n<>"]/.test(trimmed) ? trimmed : ''
  }
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.href
      : ''
  } catch {
    return ''
  }
}

function safeMediaOrRelativeUrl(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback
  const trimmed = raw.trim()
  if (!trimmed) return fallback
  if (trimmed.startsWith('/') || trimmed.startsWith('data:image/')) {
    return trimmed.startsWith('data:image/') && !/^data:image\/(?:png|webp|jpeg|avif|svg\+xml);/i.test(trimmed)
      ? fallback
      : trimmed
  }
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.href
      : fallback
  } catch {
    return fallback
  }
}

function sanitizeOrderString(raw: unknown): string {
  if (typeof raw !== 'string') return VALID_ORDER_TOKENS.join(',')
  const tokens = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => VALID_ORDER_TOKENS.includes(s))
  const unique = new Set(tokens)
  for (const token of VALID_ORDER_TOKENS) unique.add(token)
  return Array.from(unique).join(',')
}

export const footerConfig: FooterConfig = {
  content: {
    agency: 'ICS',
    logo: '',
    mobileLogo: '',
    artworkLogo: '',
    mobileArtworkLogo: '',
    logoAlt: 'ICS — Creative Media Studio',
    wordmark: '',
    description:
      'A creative studio for branding, shoots, video edits, graphic design and social media.',
    heading: 'Good things start',
    highlight: 'with a conversation.',
    ctaLabel: "Let's talk",
    destination: '#contact',
    groups: defaultFooterGroups,
    contact: {
      title: 'Get in touch',
      email: '',
      phone: '',
      whatsapp: '',
      address: '',
      hours: '',
      links: [],
    },
    socials: [],
    legal: [],
    copyright: '© {year} {agency}. All rights reserved.',
    backLabel: 'Back to top',
  },
  visible: {
    footer: true,
    cta: true,
    heading: true,
    highlight: true,
    button: true,
    introduction: true,
    navigation: true,
    contact: true,
    socials: true,
    artwork: false,
    logo: true,
    legal: true,
    back: true,
  },
  colors: {
    background: '#0801A6',
    top: '#0801A6',
    middle: '#0232F8',
    bottom: '#8F78FA',
    heading: '#FFFFFF',
    highlight: '#DCE4FF',
    title: '#FFFFFF',
    link: '#FFFFFF',
    hover: '#DCE4FF',
    muted: '#E0E6FF',
    border: '#FFFFFF33',
    social: '#FFFFFF',
    socialHover: '#DCE4FF',
    legal: '#E0E6FF',
  },
  desktop: {
    maxWidth: 1600,
    paddingX: 0,
    top: 24,
    bottom: 14,
    heading: 38,
    align: 'left',
    button: 50,
    columns: 4,
    gap: 14,
    groupTitle: 15,
    link: 14,
    linkGap: 4,
    logoWidth: 78,
    artworkWidth: 76,
    artHeight: 78,
    radius: 14,
    icon: 36,
    socialAlign: 'flex-start',
    legalAlign: 'left',
    shapes: true,
  },
  mobile: {
    maxWidth: 720,
    paddingX: 18,
    top: 18,
    bottom: 14,
    heading: 26,
    align: 'left',
    button: 44,
    columns: 2,
    gap: 10,
    groupTitle: 14,
    link: 13,
    linkGap: 4,
    logoWidth: 68,
    artworkWidth: 76,
    artHeight: 64,
    radius: 12,
    icon: 34,
    socialAlign: 'flex-start',
    legalAlign: 'left',
    shapes: true,
    accordion: true,
    order: 'cta,intro,groups,contact,art,legal',
  },
  shapes: defaultFooterShapes,
  animation: {
    entrance: true,
    mask: true,
    duration: 0.65,
    stagger: 0.05,
    curtain: true,
    curtainDepth: 20,
    gradient: true,
    speed: 14,
    geometric: true,
    float: 8,
    rotation: 10,
    parallax: 16,
    magneticCTA: true,
    magneticSocial: true,
    hover: true,
    back: true,
    mobile: true,
  },
}

function sanitizeLinks(rawLinks: unknown): FooterLink[] {
  if (!Array.isArray(rawLinks)) return []
  return rawLinks.slice(0, 80).map((item, idx) => {
    const obj = (item && typeof item === 'object' ? item : {}) as Partial<FooterLink>
    return {
      id: typeof obj.id === 'string' && obj.id ? obj.id : `link-${idx}`,
      label: typeof obj.label === 'string' ? obj.label : '',
      href: safeFooterUrl(typeof obj.href === 'string' ? obj.href : ''),
      enabled: typeof obj.enabled === 'boolean' ? obj.enabled : true,
      newTab: Boolean(obj.newTab),
    }
  })
}

function sanitizeLayout(
  raw: Partial<FooterLayoutSettings> | undefined,
  defaults: FooterLayoutSettings,
): FooterLayoutSettings {
  const src = raw ?? {}
  return {
    maxWidth: clamp(src.maxWidth, footerLimits.maxWidth[0], footerLimits.maxWidth[1], defaults.maxWidth),
    paddingX: clamp(src.paddingX, footerLimits.paddingX[0], footerLimits.paddingX[1], defaults.paddingX),
    top: clamp(src.top, footerLimits.top[0], footerLimits.top[1], defaults.top),
    bottom: clamp(src.bottom, footerLimits.bottom[0], footerLimits.bottom[1], defaults.bottom),
    heading: clamp(src.heading, footerLimits.heading[0], footerLimits.heading[1], defaults.heading),
    align:
      src.align && footerOptions.align.includes(src.align)
        ? src.align
        : defaults.align,
    button: clamp(src.button, footerLimits.button[0], footerLimits.button[1], defaults.button),
    columns: clamp(src.columns, footerLimits.columns[0], footerLimits.columns[1], defaults.columns),
    gap: clamp(src.gap, footerLimits.gap[0], footerLimits.gap[1], defaults.gap),
    groupTitle: clamp(
      src.groupTitle,
      footerLimits.groupTitle[0],
      footerLimits.groupTitle[1],
      defaults.groupTitle,
    ),
    link: clamp(src.link, footerLimits.link[0], footerLimits.link[1], defaults.link),
    linkGap: clamp(src.linkGap, footerLimits.linkGap[0], footerLimits.linkGap[1], defaults.linkGap),
    logoWidth: clamp(
      src.logoWidth,
      footerLimits.logoWidth[0],
      footerLimits.logoWidth[1],
      defaults.logoWidth,
    ),
    artworkWidth: clamp(
      src.artworkWidth,
      footerLimits.artworkWidth[0],
      footerLimits.artworkWidth[1],
      defaults.artworkWidth,
    ),
    artHeight: clamp(
      src.artHeight,
      footerLimits.artHeight[0],
      footerLimits.artHeight[1],
      defaults.artHeight,
    ),
    radius: clamp(src.radius, footerLimits.radius[0], footerLimits.radius[1], defaults.radius),
    icon: clamp(src.icon, footerLimits.icon[0], footerLimits.icon[1], defaults.icon),
    socialAlign:
      src.socialAlign && footerOptions.socialAlign.includes(src.socialAlign)
        ? src.socialAlign
        : defaults.socialAlign,
    legalAlign:
      src.legalAlign && footerOptions.legalAlign.includes(src.legalAlign)
        ? src.legalAlign
        : defaults.legalAlign,
    shapes: typeof src.shapes === 'boolean' ? src.shapes : defaults.shapes,
  }
}

export function sanitizeFooter(raw: unknown): FooterConfig {
  if (!raw || typeof raw !== 'object') return footerConfig
  const input = raw as Partial<FooterConfig>
  const d = footerConfig

  const visible = { ...d.visible, ...(input.visible ?? {}) }
  const colors = { ...d.colors }
  if (input.colors) {
    for (const key of Object.keys(d.colors) as Array<keyof FooterConfig['colors']>) {
      colors[key] = safeColor(input.colors[key], d.colors[key])
    }
  }

  const rawContent = input.content ?? ({} as Partial<FooterConfig['content']>)
  const groups: FooterGroup[] = Array.isArray(rawContent.groups)
    ? rawContent.groups.slice(0, 80).map((g, idx) => {
        const obj = (g && typeof g === 'object' ? g : {}) as Partial<FooterGroup>
        return {
          id: typeof obj.id === 'string' && obj.id ? obj.id : `group-${idx}`,
          title: typeof obj.title === 'string' ? obj.title : '',
          links: sanitizeLinks(obj.links),
          width: clamp(obj.width, footerLimits.width[0], footerLimits.width[1], 1),
          fullMobile: Boolean(obj.fullMobile),
          accordion: typeof obj.accordion === 'boolean' ? obj.accordion : true,
          open: Boolean(obj.open),
          enabled: typeof obj.enabled === 'boolean' ? obj.enabled : true,
        }
      })
    : d.content.groups

  const socials: FooterSocial[] = Array.isArray(rawContent.socials)
    ? rawContent.socials.slice(0, 80).map((s, idx) => {
        const obj = (s && typeof s === 'object' ? s : {}) as Partial<FooterSocial>
        return {
          id: typeof obj.id === 'string' && obj.id ? obj.id : `social-${idx}`,
          label: typeof obj.label === 'string' ? obj.label : '',
          href: safeFooterUrl(typeof obj.href === 'string' ? obj.href : ''),
          platform: typeof obj.platform === 'string' ? obj.platform : '',
          icon: safeMediaOrRelativeUrl(obj.icon, ''),
          enabled: typeof obj.enabled === 'boolean' ? obj.enabled : true,
          newTab: typeof obj.newTab === 'boolean' ? obj.newTab : true,
        }
      })
    : d.content.socials

  const rawShapes = Array.isArray(input.shapes) ? input.shapes : d.shapes
  const shapes: FooterShape[] = d.shapes.map((defShape) => {
    const match = rawShapes.find((s) => s && s.id === defShape.id)
    if (!match) return defShape
    return {
      id: defShape.id,
      x: clamp(match.x, footerLimits.x[0], footerLimits.x[1], defShape.x),
      y: clamp(match.y, footerLimits.y[0], footerLimits.y[1], defShape.y),
      size: clamp(match.size, footerLimits.size[0], footerLimits.size[1], defShape.size),
      angle: clamp(match.angle, footerLimits.angle[0], footerLimits.angle[1], defShape.angle),
      color: safeColor(match.color, defShape.color),
      enabled: typeof match.enabled === 'boolean' ? match.enabled : defShape.enabled,
    }
  })

  const rawAnim = input.animation ?? ({} as Partial<FooterConfig['animation']>)

  return {
    visible,
    colors,
    content: {
      agency: typeof rawContent.agency === 'string' ? rawContent.agency : d.content.agency,
      logo: safeMediaOrRelativeUrl(rawContent.logo, ''),
      mobileLogo: safeMediaOrRelativeUrl(rawContent.mobileLogo, ''),
      artworkLogo: safeMediaOrRelativeUrl(rawContent.artworkLogo, ''),
      mobileArtworkLogo: safeMediaOrRelativeUrl(rawContent.mobileArtworkLogo, ''),
      logoAlt:
        typeof rawContent.logoAlt === 'string' ? rawContent.logoAlt : d.content.logoAlt,
      wordmark:
        typeof rawContent.wordmark === 'string' ? rawContent.wordmark : d.content.wordmark,
      description:
        typeof rawContent.description === 'string'
          ? rawContent.description
          : d.content.description,
      heading:
        typeof rawContent.heading === 'string' ? rawContent.heading : d.content.heading,
      highlight:
        typeof rawContent.highlight === 'string' ? rawContent.highlight : d.content.highlight,
      ctaLabel:
        typeof rawContent.ctaLabel === 'string' ? rawContent.ctaLabel : d.content.ctaLabel,
      destination:
        safeFooterUrl(
          typeof rawContent.destination === 'string'
            ? rawContent.destination
            : d.content.destination,
        ) || d.content.destination,
      groups,
      contact: {
        title:
          typeof rawContent.contact?.title === 'string'
            ? rawContent.contact.title
            : d.content.contact.title,
        email:
          typeof rawContent.contact?.email === 'string'
            ? rawContent.contact.email.trim()
            : '',
        phone:
          typeof rawContent.contact?.phone === 'string'
            ? rawContent.contact.phone.trim()
            : '',
        whatsapp:
          typeof rawContent.contact?.whatsapp === 'string'
            ? safeFooterUrl(rawContent.contact.whatsapp)
            : '',
        address:
          typeof rawContent.contact?.address === 'string'
            ? rawContent.contact.address
            : '',
        hours:
          typeof rawContent.contact?.hours === 'string'
            ? rawContent.contact.hours
            : '',
        links: sanitizeLinks(rawContent.contact?.links),
      },
      socials,
      legal:
        rawContent.legal !== undefined ? sanitizeLinks(rawContent.legal) : d.content.legal,
      copyright:
        typeof rawContent.copyright === 'string'
          ? rawContent.copyright
          : d.content.copyright,
      backLabel:
        typeof rawContent.backLabel === 'string'
          ? rawContent.backLabel
          : d.content.backLabel,
    },
    desktop: sanitizeLayout(input.desktop, d.desktop),
    mobile: {
      ...sanitizeLayout(input.mobile, d.mobile),
      accordion:
        typeof input.mobile?.accordion === 'boolean'
          ? input.mobile.accordion
          : d.mobile.accordion,
      order: sanitizeOrderString(input.mobile?.order ?? d.mobile.order),
    },
    shapes,
    animation: {
      entrance:
        typeof rawAnim.entrance === 'boolean' ? rawAnim.entrance : d.animation.entrance,
      mask: typeof rawAnim.mask === 'boolean' ? rawAnim.mask : d.animation.mask,
      duration: clamp(rawAnim.duration, footerLimits.duration[0], footerLimits.duration[1], d.animation.duration),
      stagger: clamp(rawAnim.stagger, footerLimits.stagger[0], footerLimits.stagger[1], d.animation.stagger),
      curtain: typeof rawAnim.curtain === 'boolean' ? rawAnim.curtain : d.animation.curtain,
      curtainDepth: clamp(
        rawAnim.curtainDepth,
        footerLimits.curtainDepth[0],
        footerLimits.curtainDepth[1],
        d.animation.curtainDepth,
      ),
      gradient: typeof rawAnim.gradient === 'boolean' ? rawAnim.gradient : d.animation.gradient,
      speed: clamp(rawAnim.speed, footerLimits.speed[0], footerLimits.speed[1], d.animation.speed),
      geometric: typeof rawAnim.geometric === 'boolean' ? rawAnim.geometric : d.animation.geometric,
      float: clamp(rawAnim.float, footerLimits.float[0], footerLimits.float[1], d.animation.float),
      rotation: clamp(rawAnim.rotation, footerLimits.rotation[0], footerLimits.rotation[1], d.animation.rotation),
      parallax: clamp(rawAnim.parallax, footerLimits.parallax[0], footerLimits.parallax[1], d.animation.parallax),
      magneticCTA:
        typeof rawAnim.magneticCTA === 'boolean'
          ? rawAnim.magneticCTA
          : d.animation.magneticCTA,
      magneticSocial:
        typeof rawAnim.magneticSocial === 'boolean'
          ? rawAnim.magneticSocial
          : d.animation.magneticSocial,
      hover: typeof rawAnim.hover === 'boolean' ? rawAnim.hover : d.animation.hover,
      back: typeof rawAnim.back === 'boolean' ? rawAnim.back : d.animation.back,
      mobile: typeof rawAnim.mobile === 'boolean' ? rawAnim.mobile : d.animation.mobile,
    },
  }
}
