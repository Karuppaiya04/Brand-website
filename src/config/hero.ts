import camera from '../assets/images/hero-workstation-1254.webp'
import cameraSmall from '../assets/images/hero-workstation-720.webp'
import reel from '../assets/video/studio-preview.mp4'

export const hero = {
  eyebrow: 'Independent creative studio',
  headline: ['Make your brand', 'impossible to', 'ignore.'],
  description: 'We build brand identities, shoot films and manage social content, all under one roof.',
  primary: 'Let’s Create',
  secondary: 'Watch Showreel',
  services: ['Branding', 'Content', 'Design', 'Media'],
  camera,
  cameraSmall,
  video: reel as string | null,
  videoTitle: 'ICS — Studio preview',
} as const
