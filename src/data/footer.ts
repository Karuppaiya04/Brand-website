export interface FooterLink {
  id: string
  label: string
  href: string
  enabled: boolean
  newTab: boolean
}

export interface FooterSocial extends FooterLink {
  platform: string
  icon: string
}

export interface FooterGroup {
  id: string
  title: string
  links: FooterLink[]
  width: number
  fullMobile: boolean
  accordion: boolean
  open: boolean
  enabled: boolean
}

export interface FooterShape {
  id: 'triangle' | 'circle' | 'semicircle' | 'square'
  x: number
  y: number
  size: number
  angle: number
  color: string
  enabled: boolean
}

export function footerLink(
  id: string,
  label: string,
  href: string,
  newTab = false,
  enabled = true,
): FooterLink {
  return { id, label, href, newTab, enabled }
}

export function footerGroup(
  id: string,
  title: string,
  links: FooterLink[],
  options: Partial<Omit<FooterGroup, 'id' | 'title' | 'links'>> = {},
): FooterGroup {
  return {
    id,
    title,
    links,
    width: options.width ?? 1,
    fullMobile: options.fullMobile ?? false,
    accordion: options.accordion ?? true,
    open: options.open ?? false,
    enabled: options.enabled ?? true,
  }
}

export const defaultFooterGroups: FooterGroup[] = [
  footerGroup(
    'explore',
    'Explore',
    [
      footerLink('exp-home', 'Home', '#home'),
      footerLink('exp-work', 'Our Work', '#work'),
      footerLink('exp-services', 'Services', '#services'),
      footerLink('exp-approach', 'Our Approach', '#process'),
      footerLink('exp-contact', 'Contact', '#contact'),
    ],
    { width: 1, fullMobile: false, accordion: true, open: false },
  ),
  footerGroup(
    'services',
    'Our Services',
    [
      footerLink('svc-branding', 'Branding', '#services'),
      footerLink('svc-production', 'Content Production', '#services'),
      footerLink('svc-video', 'Video Editing', '#services'),
      footerLink('svc-graphic', 'Graphic Designing', '#services'),
      footerLink('svc-social', 'Social Media Management', '#services'),
    ],
    { width: 1.15, fullMobile: false, accordion: true, open: false },
  ),
]

export const defaultFooterShapes: FooterShape[] = [
  {
    id: 'triangle',
    x: 11,
    y: 24,
    size: 7,
    angle: -14,
    color: '#F0E3F5',
    enabled: true,
  },
  {
    id: 'circle',
    x: 87,
    y: 24,
    size: 6.5,
    angle: 0,
    color: '#F67040',
    enabled: true,
  },
  {
    id: 'semicircle',
    x: 15,
    y: 78,
    size: 8.5,
    angle: -8,
    color: '#0028BD',
    enabled: true,
  },
  {
    id: 'square',
    x: 88,
    y: 76,
    size: 5.5,
    angle: 22,
    color: '#DAFF55',
    enabled: true,
  },
]
