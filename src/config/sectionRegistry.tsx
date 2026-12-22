import type { ReactNode } from 'react'
import type { AnyPageSectionRecord, SectionConfig, SectionType } from '../types/cms'
import { AboutUsSection } from '../components/sections/AboutUsSection'
import { CinematicShowreelSection } from '../components/sections/CinematicShowreelSection'
import { ContactEnquirySection } from '../components/sections/ContactEnquirySection'
import { FaqSection } from '../components/sections/FaqSection'
import { HeroSection } from '../components/sections/HeroSection'
import { OurApproachSection } from '../components/sections/OurApproachSection'
import { ResultsImpactSection } from '../components/sections/ResultsImpactSection'
import { SelectedWork } from '../components/sections/SelectedWork'
import { ServicesSection } from '../components/sections/ServicesSection'
import { TestimonialsSection } from '../components/sections/TestimonialsSection'
import { TrustedBrands } from '../components/sections/TrustedBrands'
import { TypographyMarqueeSection } from '../components/sections/TypographyMarqueeSection'

export interface SectionCatalogMeta {
  type: SectionType
  label: string
  category: 'Core' | 'Showcase' | 'Conversion'
  description: string
  addable: boolean
}

export const SECTION_LIBRARY_CATALOG: SectionCatalogMeta[] = [
  {
    type: 'hero',
    label: 'Hero Section',
    category: 'Core',
    description: 'Cinematic above-the-fold studio intro with camera visual and CTAs.',
    addable: true,
  },
  {
    type: 'trusted_brands',
    label: 'Trusted Brands Marquee',
    category: 'Showcase',
    description: 'Minimal horizontal partner logo marquee.',
    addable: true,
  },
  {
    type: 'portfolio',
    label: 'Selected Work & Portfolio',
    category: 'Showcase',
    description: 'Filterable project carousel across the 5 agency services.',
    addable: true,
  },
  {
    type: 'services',
    label: 'Our Services (3D Cards)',
    category: 'Core',
    description: 'Interactive 3D sculpted service cards carousel with detail modals.',
    addable: true,
  },
  {
    type: 'marquee_band',
    label: 'Kinetic Typography Marquee',
    category: 'Showcase',
    description: 'Opposite-direction oversized solid & outlined service typography.',
    addable: true,
  },
  {
    type: 'about_approach',
    label: 'Our Approach',
    category: 'Core',
    description: 'Scroll-driven stacked creative process cards over monumental type.',
    addable: true,
  },
  {
    type: 'showreel',
    label: 'Studio Showreel',
    category: 'Showcase',
    description: '4-reel showcase strip and fullscreen showreel modal.',
    addable: true,
  },
  {
    type: 'results_impact',
    label: 'Results & Impact',
    category: 'Showcase',
    description: 'Asymmetric brand-colored metrics & qualitative highlights grid.',
    addable: true,
  },
  {
    type: 'about_us',
    label: 'About Us',
    category: 'Core',
    description: 'Editorial manifesto, photography composition & 05 disciplines.',
    addable: true,
  },
  {
    type: 'testimonials',
    label: 'Testimonials Carousel',
    category: 'Showcase',
    description: 'Client endorsement slider with portrait & optional video review.',
    addable: true,
  },
  {
    type: 'faq',
    label: 'FAQ Accordion',
    category: 'Conversion',
    description: 'Sticky heading column with expandable studio Q&A items.',
    addable: true,
  },
  {
    type: 'contact_cta',
    label: 'Contact & Project Enquiry',
    category: 'Conversion',
    description: 'Simple enquiry form wired straight into /admin Enquiries inbox.',
    addable: true,
  },
]

export function renderDynamicSection(section: AnyPageSectionRecord): ReactNode {
  if (!section.isEnabled) return null

  switch (section.type) {
    case 'hero':
      return (
        <HeroSection
          key={section.id}
          sectionId={section.sectionKey}
          config={section.config as SectionConfig<'hero'>}
        />
      )
    case 'trusted_brands':
      return (
        <TrustedBrands
          key={section.id}
          config={{
            id: section.sectionKey,
            type: 'trusted_brands',
            visible: section.isEnabled,
            displayOrder: section.displayOrder,
            ...(section.config as SectionConfig<'trusted_brands'>),
          }}
        />
      )
    case 'portfolio':
      return (
        <SelectedWork
          key={section.id}
          config={{
            id: section.sectionKey,
            type: 'portfolio',
            visible: section.isEnabled,
            displayOrder: section.displayOrder,
            ...(section.config as SectionConfig<'portfolio'>),
          }}
        />
      )
    case 'services':
      return (
        <ServicesSection
          key={section.id}
          config={{
            id: section.sectionKey,
            type: 'services',
            visible: section.isEnabled,
            displayOrder: section.displayOrder,
            ...(section.config as SectionConfig<'services'>),
          }}
        />
      )
    case 'marquee_band':
      return (
        <TypographyMarqueeSection
          key={section.id}
          config={{
            id: section.sectionKey,
            type: 'marquee_band',
            visible: section.isEnabled,
            displayOrder: section.displayOrder,
            ...(section.config as SectionConfig<'marquee_band'>),
          }}
        />
      )
    case 'about_approach':
      return (
        <OurApproachSection
          key={section.id}
          config={{
            id: section.sectionKey,
            type: 'about_approach',
            visible: section.isEnabled,
            displayOrder: section.displayOrder,
            ...(section.config as SectionConfig<'about_approach'>),
          }}
        />
      )
    case 'showreel':
      return (
        <CinematicShowreelSection
          key={section.id}
          config={{
            id: section.sectionKey,
            type: 'showreel',
            visible: section.isEnabled,
            displayOrder: section.displayOrder,
            ...(section.config as SectionConfig<'showreel'>),
          }}
        />
      )
    case 'results_impact':
      return (
        <ResultsImpactSection
          key={section.id}
          config={{
            id: section.sectionKey,
            type: 'results_impact',
            visible: section.isEnabled,
            displayOrder: section.displayOrder,
            ...(section.config as SectionConfig<'results_impact'>),
          }}
        />
      )
    case 'about_us':
      return (
        <AboutUsSection
          key={section.id}
          config={{
            id: section.sectionKey,
            type: 'about_us',
            visible: section.isEnabled,
            displayOrder: section.displayOrder,
            ...(section.config as SectionConfig<'about_us'>),
          }}
        />
      )
    case 'testimonials':
      return (
        <TestimonialsSection
          key={section.id}
          config={{
            id: section.sectionKey,
            type: 'testimonials',
            visible: section.isEnabled,
            displayOrder: section.displayOrder,
            ...(section.config as SectionConfig<'testimonials'>),
          }}
        />
      )
    case 'faq':
      return (
        <FaqSection
          key={section.id}
          config={{
            id: section.sectionKey,
            type: 'faq',
            visible: section.isEnabled,
            displayOrder: section.displayOrder,
            ...(section.config as SectionConfig<'faq'>),
          }}
        />
      )
    case 'contact_cta':
      return (
        <ContactEnquirySection
          key={section.id}
          config={{
            id: section.sectionKey,
            type: 'contact_cta',
            visible: section.isEnabled,
            displayOrder: section.displayOrder,
            ...(section.config as SectionConfig<'contact_cta'>),
          }}
        />
      )
    default:
      return null
  }
}
