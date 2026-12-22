import type {
  ContactFormFieldConfig,
  ContactSelectionOption,
  ContactServiceOption,
} from '../types/cms'

/**
 * Editable default service options strictly covering the agency's
 * five confirmed creative disciplines plus optional undecided fallback.
 */
export const defaultContactServiceOptions: ContactServiceOption[] = [
  {
    id: 'svc-branding',
    slug: 'branding',
    label: 'Branding',
    isFallbackOption: false,
    preselected: false,
    enabled: true,
    order: 0,
  },
  {
    id: 'svc-content-production',
    slug: 'content-production',
    label: 'Content Production',
    isFallbackOption: false,
    preselected: false,
    enabled: true,
    order: 1,
  },
  {
    id: 'svc-video-editing',
    slug: 'video-editing',
    label: 'Video Editing',
    isFallbackOption: false,
    preselected: false,
    enabled: true,
    order: 2,
  },
  {
    id: 'svc-graphic-designing',
    slug: 'graphic-designing',
    label: 'Graphic Design',
    isFallbackOption: false,
    preselected: false,
    enabled: true,
    order: 3,
  },
  {
    id: 'svc-social-media-management',
    slug: 'social-media-management',
    label: 'Social Media Management',
    isFallbackOption: false,
    preselected: false,
    enabled: true,
    order: 4,
  },
  {
    id: 'svc-not-sure',
    slug: 'not-sure',
    label: 'Not sure yet',
    isFallbackOption: true,
    preselected: false,
    enabled: false,
    order: 5,
  },
]

/**
 * Dynamic Group 02 field schema.
 * Admins can edit, reorder, toggle, or add extra fields without editing JSX.
 */
export const defaultContactFields: ContactFormFieldConfig[] = [
  {
    id: 'field-full-name',
    name: 'fullName',
    type: 'text',
    label: 'Name',
    placeholder: 'Your name',
    helpText: '',
    required: true,
    defaultValue: '',
    maxLength: 120,
    autoComplete: 'name',
    desktopWidth: 'half',
    mobileWidth: 'full',
    visible: true,
    enabled: true,
    order: 0,
  },
  {
    id: 'field-email',
    name: 'email',
    type: 'email',
    label: 'Email',
    placeholder: 'you@example.com',
    helpText: '',
    required: true,
    defaultValue: '',
    maxLength: 160,
    autoComplete: 'email',
    desktopWidth: 'half',
    mobileWidth: 'full',
    visible: true,
    enabled: true,
    order: 1,
  },
  {
    id: 'field-company',
    name: 'company',
    type: 'text',
    label: 'Brand (optional)',
    placeholder: 'Brand name',
    helpText: '',
    required: false,
    defaultValue: '',
    maxLength: 140,
    autoComplete: 'organization',
    desktopWidth: 'half',
    mobileWidth: 'full',
    visible: true,
    enabled: false,
    order: 2,
  },
  {
    id: 'field-phone',
    name: 'phone',
    type: 'tel',
    label: 'Phone (optional)',
    placeholder: 'Phone number',
    helpText: '',
    required: false,
    defaultValue: '',
    maxLength: 28,
    autoComplete: 'tel',
    desktopWidth: 'half',
    mobileWidth: 'full',
    visible: true,
    enabled: false,
    order: 3,
  },
  {
    id: 'field-website-url',
    name: 'websiteUrl',
    type: 'url',
    label: 'Website / Social Media Link',
    placeholder: 'Your website or social profile',
    helpText: '',
    required: false,
    defaultValue: '',
    maxLength: 240,
    autoComplete: 'url',
    desktopWidth: 'full',
    mobileWidth: 'full',
    visible: true,
    enabled: false,
    order: 4,
  },
]

/**
 * Proposed enquiry qualification ranges only — subject to client approval;
 * not published fixed package pricing.
 */
export const defaultBudgetOptions: ContactSelectionOption[] = [
  {
    id: 'budget-under-25k',
    label: 'Under ₹25,000',
    value: 'under-25000',
    isDraftProposal: true,
    enabled: true,
    order: 0,
  },
  {
    id: 'budget-25k-50k',
    label: '₹25,000–₹50,000',
    value: '25000-50000',
    isDraftProposal: true,
    enabled: true,
    order: 1,
  },
  {
    id: 'budget-50k-100k',
    label: '₹50,000–₹1,00,000',
    value: '50000-100000',
    isDraftProposal: true,
    enabled: true,
    order: 2,
  },
  {
    id: 'budget-over-100k',
    label: '₹1,00,000+',
    value: 'over-100000',
    isDraftProposal: true,
    enabled: true,
    order: 3,
  },
  {
    id: 'budget-undecided',
    label: 'Not decided yet',
    value: 'not-decided',
    isDraftProposal: true,
    enabled: true,
    order: 4,
  },
]

/**
 * Preferred client timeline options (optional group; hidden by default until enabled).
 */
export const defaultTimelineOptions: ContactSelectionOption[] = [
  {
    id: 'timeline-asap',
    label: 'As soon as possible',
    value: 'asap',
    isDraftProposal: true,
    enabled: true,
    order: 0,
  },
  {
    id: 'timeline-1-month',
    label: 'Within one month',
    value: 'within-one-month',
    isDraftProposal: true,
    enabled: true,
    order: 1,
  },
  {
    id: 'timeline-2-3-months',
    label: 'Within two to three months',
    value: 'two-to-three-months',
    isDraftProposal: true,
    enabled: true,
    order: 2,
  },
  {
    id: 'timeline-flexible',
    label: 'Flexible',
    value: 'flexible',
    isDraftProposal: true,
    enabled: true,
    order: 3,
  },
  {
    id: 'timeline-undecided',
    label: 'Not decided yet',
    value: 'not-decided',
    isDraftProposal: true,
    enabled: true,
    order: 4,
  },
]
