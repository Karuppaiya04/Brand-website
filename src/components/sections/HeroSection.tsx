import { useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowUpRight, Clapperboard, Layers, PenTool, Play, Sparkles, Video } from 'lucide-react'
import { Container } from '../layout/Layout'
import { ButtonLink } from '../ui/Button'
import { VideoModal } from '../ui/VideoModal'
import { assets } from '../../assets'
import { defaultHeroSectionConfig } from '../../services/cmsDefaults'
import { resolveSafeColor } from '../../config/sections/trustedBrands.config'
import type { HeroFloatingChip, SectionConfig } from '../../types/cms'
import { useStudioMotion } from '../../hooks/useStudioMotion'
import { heroMotion } from './heroMotion'
import './HeroSection.css'

export interface HeroSectionProps {
  config?: SectionConfig<'hero'>
  sectionId?: string
}

function chipIcon(name: HeroFloatingChip['iconName']) {
  if (name === 'clapperboard') return <Clapperboard />
  if (name === 'pen-tool') return <PenTool />
  if (name === 'sparkles') return <Sparkles />
  if (name === 'video') return <Video />
  if (name === 'layers') return <Layers />
  return <PenTool />
}

function StudioBadge({ text, logoUrl }: { text: string; logoUrl: string }) {
  return (
    <div className="hero-layer hero-seal" aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <defs>
          <path id="studio-ring" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1 -94 0" />
        </defs>
        <text>
          <textPath href="#studio-ring" textLength="294">
            {text}
          </textPath>
        </text>
      </svg>
      <img src={logoUrl} alt="" />
    </div>
  )
}

function Visual({ content }: { content: SectionConfig<'hero'>['content'] }) {
  const chips = content.floatingChips
    .filter((c) => c.enabled)
    .sort((a, b) => a.order - b.order)
  const mobileSrc = content.heroPortraitMobile?.url || content.heroPortrait.url
  const srcSet =
    content.heroPortraitMobile?.url && content.heroPortraitMobile.url !== content.heroPortrait.url
      ? `${mobileSrc} 720w, ${content.heroPortrait.url} 1254w`
      : undefined

  return (
    <div className="hero-scene">
      <div className="hero-layer hero-disc" data-depth="-14" />
      <div className="hero-layer hero-orb" data-depth="24" />
      <div className="hero-layer hero-triangle" data-depth="-35" />
      <img
        className="hero-camera"
        src={content.heroPortrait.url}
        srcSet={srcSet}
        sizes={srcSet ? '(max-width: 760px) 100vw, 48vw' : undefined}
        width={content.heroPortrait.width ?? 1254}
        height={content.heroPortrait.height ?? 1254}
        fetchPriority="high"
        alt={content.heroPortrait.alt}
      />
      {chips.map((chip, idx) => (
        <div
          key={chip.id}
          className={`hero-layer hero-chip ${idx === 0 || chip.position === 'top-left' ? 'hero-film' : 'hero-design'}`}
          data-depth={String(chip.depth)}
        >
          {chipIcon(chip.iconName)} {chip.label}
        </div>
      ))}
      <div className="hero-layer hero-square" data-depth="36" />
      <StudioBadge text={content.badgeRingText} logoUrl={assets.brand.logo} />
    </div>
  )
}

export function HeroSection({
  config = defaultHeroSectionConfig,
  sectionId = 'home',
}: HeroSectionProps) {
  const ref = useStudioMotion(heroMotion)
  const [playing, setPlaying] = useState(false)
  const { content, design } = config

  if (!design.visible) return null

  const videoUrl = content.showreelVideo?.url ?? null
  const customVars = {
    '--hero-accent': resolveSafeColor(design.accentColor, '#DAFF55'),
    '--hero-heading': resolveSafeColor(design.headingColor, '#FFFFFF'),
  } as CSSProperties

  return (
    <section
      id={sectionId}
      className="ics-hero"
      ref={ref}
      style={customVars}
      aria-labelledby="hero-heading"
    >
      <div className="hero-light" />
      <Container className="hero-inner">
        <div className="hero-copy">
          <h1 id="hero-heading">
            {content.headlineLines.map((line, i) => (
              <span className="hero-line" key={`${line.text}-${i}`}>
                <span>{line.emphasized ? <em>{line.text}</em> : line.text}</span>{' '}
              </span>
            ))}
          </h1>
          <p className="hero-description">{content.description}</p>
          <div className="hero-controls">
            <div>
              <ButtonLink className="hero-start" href={content.primaryCta.href || '#contact'}>
                {content.primaryCta.label} <ArrowUpRight aria-hidden="true" />
              </ButtonLink>
            </div>
            {videoUrl && (
              <button
                className="hero-play"
                aria-haspopup="dialog"
                onClick={() => setPlaying(true)}
              >
                <span>
                  <Play size={17} fill="currentColor" aria-hidden="true" />
                </span>
                {content.secondaryCtaLabel}
              </button>
            )}
          </div>
        </div>
        <Visual content={content} />
        {content.showScrollCue && (
          <div className="hero-base">
            <button
              className="hero-scroll"
              aria-label="Scroll to next section"
              onClick={() =>
                document.getElementById('work')?.scrollIntoView({
                  behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                    ? 'instant'
                    : 'smooth',
                })
              }
            >
              <ArrowDown size={19} />
            </button>
          </div>
        )}
      </Container>
      {playing && videoUrl && (
        <VideoModal
          src={videoUrl}
          title={content.showreelTitle}
          close={() => {
            setPlaying(false)
            ref.current?.querySelector<HTMLButtonElement>('.hero-play')?.focus({ preventScroll: true })
          }}
        />
      )}
    </section>
  )
}
