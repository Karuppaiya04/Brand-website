import { useState, type CSSProperties } from 'react'
import { heroShowcaseCards } from '../../config/hero'
import { Container } from '../layout/Layout'
import { ButtonLink } from '../ui/Button'
import { VideoModal } from '../ui/VideoModal'
import { defaultHeroSectionConfig } from '../../services/cmsDefaults'
import { resolveSafeColor } from '../../config/sections/trustedBrands.config'
import type { SectionConfig } from '../../types/cms'
import { useStudioMotion } from '../../hooks/useStudioMotion'
import { HeroPixelGrid } from './HeroPixelGrid'
import { heroMotion } from './heroMotion'
import './HeroSection.css'

export interface HeroSectionProps {
  config?: SectionConfig<'hero'>
  sectionId?: string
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
    '--hero-accent': resolveSafeColor(design.accentColor, '#0232F8'),
    '--hero-heading': resolveSafeColor(design.headingColor, '#101116'),
  } as CSSProperties

  const handleCardScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    document.getElementById('work')?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return (
    <section
      id={sectionId}
      className="ics-hero"
      ref={ref}
      style={customVars}
      aria-labelledby="hero-heading"
    >
      <HeroPixelGrid containerRef={ref} />
      <Container className="hero-inner">
        <h1 id="hero-heading" className="hero-headline">
          {content.headlineLines.map((line, i) => (
            <span className="hero-line" key={`${line.text}-${i}`}>
              <span>{line.text}</span>
            </span>
          ))}
        </h1>

        <div className="hero-deck-stage">
          <span className="hero-tag hero-tag-left" data-depth="14" aria-hidden="true">
            @ics.branding
          </span>
          <span className="hero-tag hero-tag-right" data-depth="-14" aria-hidden="true">
            @ics.studio
          </span>

          <div className="hero-fan" role="list" aria-label="Featured studio portfolio deck">
            {heroShowcaseCards.map((card, idx) => (
              <a
                key={card.id}
                role="listitem"
                href="#work"
                className={`hero-fan-card is-pos-${idx}`}
                aria-label={`${card.label} — View work`}
                onClick={handleCardScroll}
              >
                <img
                  src={card.src}
                  alt={card.alt}
                  width={560}
                  height={560}
                  fetchPriority={idx === 3 ? 'high' : 'auto'}
                  loading="eager"
                />
              </a>
            ))}
          </div>
        </div>

        <p className="hero-description">{content.description}</p>

        <div className="hero-controls">
          <ButtonLink className="hero-start" href={content.primaryCta.href || '#contact'}>
            {content.primaryCta.label}
          </ButtonLink>
          {videoUrl && (
            <button
              type="button"
              className="hero-play"
              aria-haspopup="dialog"
              onClick={() => setPlaying(true)}
            >
              {content.secondaryCtaLabel}
            </button>
          )}
        </div>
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
