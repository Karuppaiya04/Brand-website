import type { TypographyMarqueeRowConfig } from '../types/cms'

/**
 * Default two-row kinetic agency discipline marquee.
 * Alternates solid white (#FFFFFF) and lavender-outlined (#F0E3F5) typography
 * separated by the four client-approved geometric accents.
 */
export const defaultTypographyMarqueeRows: TypographyMarqueeRowConfig[] = [
  {
    id: 'tm-row-1',
    direction: 'left',
    speedSec: 26,
    displayOrder: 0,
    visible: true,
    items: [
      {
        id: 'tm-r1-branding',
        text: 'Branding',
        styleMode: 'solid',
        textColor: null,
        separatorShape: 'square',
        separatorColor: { kind: 'token', token: 'lime' },
        customSeparator: null,
        displayOrder: 0,
        visible: true,
      },
      {
        id: 'tm-r1-production',
        text: 'Content Production',
        styleMode: 'outlined',
        textColor: { kind: 'token', token: 'coral' },
        separatorShape: 'triangle',
        separatorColor: { kind: 'token', token: 'lavender' },
        customSeparator: null,
        displayOrder: 1,
        visible: true,
      },
      {
        id: 'tm-r1-video',
        text: 'Video Editing',
        styleMode: 'solid',
        textColor: null,
        separatorShape: 'circle',
        separatorColor: { kind: 'token', token: 'coral' },
        customSeparator: null,
        displayOrder: 2,
        visible: true,
      },
    ],
  },
  {
    id: 'tm-row-2',
    direction: 'right',
    speedSec: 28,
    displayOrder: 1,
    visible: true,
    items: [
      {
        id: 'tm-r2-graphic',
        text: 'Graphic Design',
        styleMode: 'outlined',
        textColor: { kind: 'token', token: 'violet' },
        separatorShape: 'semicircle',
        separatorColor: { kind: 'token', token: 'royal' },
        customSeparator: null,
        displayOrder: 0,
        visible: true,
      },
      {
        id: 'tm-r2-social',
        text: 'Social Media Management',
        styleMode: 'solid',
        textColor: { kind: 'token', token: 'lavender' },
        separatorShape: 'square',
        separatorColor: { kind: 'token', token: 'lime' },
        customSeparator: null,
        displayOrder: 1,
        visible: true,
      },
    ],
  },
]
