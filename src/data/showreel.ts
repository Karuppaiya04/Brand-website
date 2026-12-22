import showreelPosterDesktop from '../assets/images/showreel-poster.webp'
import showreelPosterMobile from '../assets/images/showreel-poster-mobile.webp'
import showreelPreviewVideo from '../assets/video/showreel-preview.mp4'
import reelVerticalVideo from '../assets/video/reel-vertical-sample.mp4'
import studioPreviewVideo from '../assets/video/studio-preview.mp4'
import brandingImg from '../assets/images/work/work-branding.webp'
import productionImg from '../assets/images/work/work-production.webp'
import graphicImg from '../assets/images/work/work-graphic.webp'
import socialImg from '../assets/images/work/work-social.webp'
import reelPosterImg from '../assets/images/work/work-reel-poster.webp'
import type { MediaRef, ShowreelMontageItem } from '../types/cms'

export const defaultShowreelDesktopPoster: MediaRef = {
  mediaId: null,
  url: showreelPosterDesktop,
  alt: 'Creative showcase montage spanning branding, content production, graphic designing, social media management, and video editing',
  width: 1600,
  height: 900,
  mimeType: 'image/webp',
}

export const defaultShowreelMobilePoster: MediaRef = {
  mediaId: null,
  url: showreelPosterMobile,
  alt: 'Creative agency five-discipline showcase poster',
  width: 960,
  height: 720,
  mimeType: 'image/webp',
}

export const defaultShowreelPreviewVideo: MediaRef = {
  mediaId: null,
  url: showreelPreviewVideo,
  alt: 'ICS creative agency multidisciplinary showreel preview',
  width: 1280,
  height: 720,
  mimeType: 'video/mp4',
}

/**
 * Four initial vertical reel cards aligned to the agency's core services.
 * Replace with client-approved vertical project reels via CMS configuration.
 */
export const defaultShowreelMontageItems: ShowreelMontageItem[] = [
  {
    id: 'montage-branding',
    serviceCategory: 'branding',
    title: 'Packaging & Identity',
    subtitle: 'Branding',
    actionLabel: '9:16 Sample Reel',
    mediaType: 'video',
    desktopMedia: {
      mediaId: null,
      url: brandingImg,
      alt: 'Brand packaging and identity stationery showcase (sample)',
      width: 1280,
      height: 800,
      mimeType: 'image/webp',
    },
    mobileMedia: null,
    videoUrl: reelVerticalVideo,
    videoProvider: 'mp4',
    durationMs: 3200,
    transitionType: 'crossfade',
    displayOrder: 0,
    visible: true,
  },
  {
    id: 'montage-production',
    serviceCategory: 'content-production',
    title: 'Studio Product Shoot',
    subtitle: 'Content Production',
    actionLabel: 'Production Clip',
    mediaType: 'video',
    desktopMedia: {
      mediaId: null,
      url: productionImg,
      alt: 'Sculptural commercial product campaign still (sample)',
      width: 1280,
      height: 800,
      mimeType: 'image/webp',
    },
    mobileMedia: null,
    videoUrl: studioPreviewVideo,
    videoProvider: 'mp4',
    durationMs: 3200,
    transitionType: 'mask-reveal',
    displayOrder: 1,
    visible: true,
  },
  {
    id: 'montage-video',
    serviceCategory: 'video-editing',
    title: 'Short-Form Reel',
    subtitle: 'Video Editing',
    actionLabel: 'Reel Sample',
    mediaType: 'video',
    desktopMedia: {
      mediaId: null,
      url: reelPosterImg,
      alt: 'Dynamic motion colour grade vertical frame (sample)',
      width: 720,
      height: 1280,
      mimeType: 'image/webp',
    },
    mobileMedia: null,
    videoUrl: reelVerticalVideo,
    videoProvider: 'mp4',
    durationMs: 3200,
    transitionType: 'mask-reveal',
    displayOrder: 2,
    visible: true,
  },
  {
    id: 'montage-social',
    serviceCategory: 'social-media-management',
    title: 'Campaign Visual Grid',
    subtitle: 'Design & Social',
    actionLabel: 'Campaign Reel',
    mediaType: 'video',
    desktopMedia: {
      mediaId: null,
      url: socialImg,
      alt: 'Editorial social campaign visual grid (sample)',
      width: 960,
      height: 1200,
      mimeType: 'image/webp',
    },
    mobileMedia: null,
    videoUrl: showreelPreviewVideo,
    videoProvider: 'mp4',
    durationMs: 3200,
    transitionType: 'crossfade',
    displayOrder: 3,
    visible: true,
  },
  {
    id: 'montage-graphic',
    serviceCategory: 'graphic-designing',
    title: 'Graphic Designing — Editorial Poster System',
    subtitle: 'Graphic Design | Campaign Print',
    actionLabel: 'Visual System Preview',
    mediaType: 'image',
    desktopMedia: {
      mediaId: null,
      url: graphicImg,
      alt: 'Geometric campaign poster triptych (sample)',
      width: 1280,
      height: 800,
      mimeType: 'image/webp',
    },
    mobileMedia: null,
    videoUrl: showreelPreviewVideo,
    videoProvider: 'mp4',
    durationMs: 3200,
    transitionType: 'slide-horizontal',
    displayOrder: 4,
    visible: false,
  },
]
