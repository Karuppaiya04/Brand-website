import kovaLogo from '../assets/logos/partner-kova.svg'
import veloLogo from '../assets/logos/partner-velo.svg'
import monoLogo from '../assets/logos/partner-mono.svg'
import nordLogo from '../assets/logos/partner-nord.svg'
import fluxLogo from '../assets/logos/partner-flux.svg'
import apexLogo from '../assets/logos/partner-apex.svg'
import solaLogo from '../assets/logos/partner-sola.svg'
import type { TrustedBrandLogoItem } from '../types/cms'

/**
 * Placeholder partner marks used until client-approved partner logos are supplied.
 * Each asset preserves its intrinsic aspect ratio on a transparent canvas.
 */
export const defaultTrustedBrands: TrustedBrandLogoItem[] = [
  {
    id: 'brand-placeholder-kova',
    brandName: 'Kova',
    image: {
      mediaId: null,
      url: kovaLogo,
      alt: 'Kova placeholder partner logo',
      width: 124,
      height: 44,
      mimeType: 'image/svg+xml',
    },
    altText: 'Kova placeholder partner logo',
    websiteUrl: null,
    displayOrder: 0,
    visible: true,
    isPlaceholder: true,
  },
  {
    id: 'brand-placeholder-velo',
    brandName: 'Velo',
    image: {
      mediaId: null,
      url: veloLogo,
      alt: 'Velo placeholder partner logo',
      width: 124,
      height: 44,
      mimeType: 'image/svg+xml',
    },
    altText: 'Velo placeholder partner logo',
    websiteUrl: null,
    displayOrder: 1,
    visible: true,
    isPlaceholder: true,
  },
  {
    id: 'brand-placeholder-mono',
    brandName: 'Mono',
    image: {
      mediaId: null,
      url: monoLogo,
      alt: 'Mono placeholder partner logo',
      width: 132,
      height: 44,
      mimeType: 'image/svg+xml',
    },
    altText: 'Mono placeholder partner logo',
    websiteUrl: null,
    displayOrder: 2,
    visible: true,
    isPlaceholder: true,
  },
  {
    id: 'brand-placeholder-nord',
    brandName: 'Nord',
    image: {
      mediaId: null,
      url: nordLogo,
      alt: 'Nord placeholder partner logo',
      width: 128,
      height: 44,
      mimeType: 'image/svg+xml',
    },
    altText: 'Nord placeholder partner logo',
    websiteUrl: null,
    displayOrder: 3,
    visible: true,
    isPlaceholder: true,
  },
  {
    id: 'brand-placeholder-flux',
    brandName: 'Flux',
    image: {
      mediaId: null,
      url: fluxLogo,
      alt: 'Flux placeholder partner logo',
      width: 124,
      height: 44,
      mimeType: 'image/svg+xml',
    },
    altText: 'Flux placeholder partner logo',
    websiteUrl: null,
    displayOrder: 4,
    visible: true,
    isPlaceholder: true,
  },
  {
    id: 'brand-placeholder-apex',
    brandName: 'Apex',
    image: {
      mediaId: null,
      url: apexLogo,
      alt: 'Apex placeholder partner logo',
      width: 126,
      height: 44,
      mimeType: 'image/svg+xml',
    },
    altText: 'Apex placeholder partner logo',
    websiteUrl: null,
    displayOrder: 5,
    visible: true,
    isPlaceholder: true,
  },
  {
    id: 'brand-placeholder-sola',
    brandName: 'Sola',
    image: {
      mediaId: null,
      url: solaLogo,
      alt: 'Sola placeholder partner logo',
      width: 124,
      height: 44,
      mimeType: 'image/svg+xml',
    },
    altText: 'Sola placeholder partner logo',
    websiteUrl: null,
    displayOrder: 6,
    visible: true,
    isPlaceholder: true,
  },
]
