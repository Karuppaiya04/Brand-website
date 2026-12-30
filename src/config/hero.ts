import cardPoster01 from '../assets/images/hero-cards/poster-01.webp'
import cardEditorialCoral from '../assets/images/hero-cards/editorial-coral.webp'
import cardBranding from '../assets/images/work/work-branding.webp'
import cardCampaignPrism from '../assets/images/hero-cards/campaign-prism.webp'
import cardSocial from '../assets/images/work/work-social.webp'
import cardGraphic from '../assets/images/work/work-graphic.webp'
import cardProduction from '../assets/images/work/work-production.webp'
import reel from '../assets/video/studio-preview.mp4'

export interface HeroShowcaseCard {
  id: string
  src: string
  alt: string
  label: string
}

export const heroShowcaseCards: HeroShowcaseCard[] = [
  {
    id: 'fan-graphic-01',
    src: cardPoster01,
    alt: 'Bold cobalt and neon lime Swiss geometric poster graphic design',
    label: 'Graphic Design',
  },
  {
    id: 'fan-branding-coral',
    src: cardEditorialCoral,
    alt: 'Luxury sunlit coral amber packaging and stationery branding direction',
    label: 'Brand Identity',
  },
  {
    id: 'fan-packaging',
    src: cardBranding,
    alt: 'Matte black and cobalt tactile brand stationery and packaging system',
    label: 'Packaging Design',
  },
  {
    id: 'fan-campaign-prism',
    src: cardCampaignPrism,
    alt: 'Cinema production and prism motion direction campaign collage',
    label: 'Content & Video',
  },
  {
    id: 'fan-social-editorial',
    src: cardSocial,
    alt: 'Editorial fashion campaign grid curated for social media channels',
    label: 'Social Media',
  },
  {
    id: 'fan-posters-swiss',
    src: cardGraphic,
    alt: 'Minimalist Swiss typographic grid posters for cultural exhibition',
    label: 'Print Direction',
  },
  {
    id: 'fan-commercial-shoot',
    src: cardProduction,
    alt: 'Commercial luxury fragrance bottle studio lighting photography',
    label: 'Commercial Shoots',
  },
]

export const hero = {
  eyebrow: 'Independent creative studio',
  headline: ['Make your brand', 'impossible to ignore.'],
  description:
    'Branding, content production, video editing, graphic design, and social media — built under one roof.',
  primary: 'Let’s Create',
  secondary: 'Watch Showreel',
  services: ['Branding', 'Content', 'Design', 'Media'],
  camera: cardCampaignPrism,
  cameraSmall: cardEditorialCoral,
  video: reel as string | null,
  videoTitle: 'ICS — Studio preview',
} as const
