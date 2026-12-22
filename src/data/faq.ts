import type { FaqItemConfig } from '../types/cms'

/**
 * Editable draft FAQ entries for Phase 13.
 * Covers the agency's five core disciplines only (Branding, Content Production,
 * Video Editing, Graphic Designing, Social Media Management) without fabricated
 * timelines, pricing tiers, guaranteed metrics, or refund commitments.
 */
export const defaultFaqItems: FaqItemConfig[] = [
  {
    id: 'faq-01',
    number: '01',
    question: 'What services do you offer?',
    answer:
      "Branding, content shoots, video editing, graphic design and social media management — all done in-house.",
    category: 'general',
    displayOrder: 0,
    visible: true,
    enabled: true,
    isDraft: true,
  },
  {
    id: 'faq-02',
    number: '02',
    question: 'Can I book just one service?',
    answer:
      "Yes. Book a single service like reels editing or logo design, or bundle a few together.",
    category: 'general',
    displayOrder: 1,
    visible: true,
    enabled: true,
    isDraft: true,
  },
  {
    id: 'faq-03',
    number: '03',
    question: 'How does your creative process work?',
    answer:
      "We start with a quick chat about what you need, plan the look, create drafts for your review, and send ready-to-use files.",
    category: 'content-production',
    displayOrder: 2,
    visible: true,
    enabled: true,
    isDraft: true,
  },
  {
    id: 'faq-04',
    number: '04',
    question: 'How long does a project take?',
    answer:
      "Quick edits or designs take a few days; full branding or shoots take a couple of weeks. Tell us your launch date and we'll plan around it.",
    category: 'video-editing',
    displayOrder: 3,
    visible: true,
    enabled: true,
    isDraft: true,
  },
  {
    id: 'faq-05',
    number: '05',
    question: 'Do you manage Instagram & social media?',
    answer:
      "Yes. We plan monthly content, design posts, cut reels, schedule them, and send simple monthly updates.",
    category: 'social-media-management',
    displayOrder: 4,
    visible: true,
    enabled: true,
    isDraft: true,
  },
  {
    id: 'faq-06',
    number: '06',
    question: 'Can you help build my brand identity?',
    answer:
      "Yes — logo, colours, fonts, packaging and simple brand guidelines you can hand to anyone.",
    category: 'branding',
    displayOrder: 5,
    visible: true,
    enabled: true,
    isDraft: true,
  },
  {
    id: 'faq-07',
    number: '07',
    question: 'How much do you charge?',
    answer:
      "We price each project based on what you actually need — shoot days, edit count and timeline. Drop us a message and we'll share a clear estimate.",
    category: 'graphic-designing',
    displayOrder: 6,
    visible: true,
    enabled: true,
    isDraft: true,
  },
  {
    id: 'faq-08',
    number: '08',
    question: 'How do I get started?',
    answer:
      "Just pop your name, email and a quick note in the form below — we'll get right back to you.",
    category: 'general',
    displayOrder: 7,
    visible: true,
    enabled: true,
    isDraft: true,
  },
]
