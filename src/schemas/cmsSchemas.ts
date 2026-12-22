import { z } from 'zod'
import { CMS_CONSTRAINTS } from '../types/cms'

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true
      if (val.startsWith('/') || val.startsWith('#')) return true
      if (/^(mailto|tel):/i.test(val)) return true
      try {
        const parsed = new URL(val)
        return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      } catch {
        return false
      }
    },
    { message: 'Enter a valid https:// URL, /path, or #section anchor.' },
  )

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, 'Enter a valid hex color like #DAFF55')

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid admin email address'),
  password: z.string().min(4, 'Enter your password / studio passphrase'),
})

export const enquiryInputSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Please enter a valid email').max(160),
  serviceInterest: z.string().trim().max(200).optional().default('General'),
  projectDescription: z
    .string()
    .trim()
    .min(3, 'Please enter a short message')
    .max(3000),
})

export const navigationItemFormSchema = z.object({
  label: z.string().trim().min(1, 'Label is required').max(40),
  targetType: z.enum(['anchor', 'route', 'external', 'modal']),
  href: z.string().trim().min(1, 'Destination is required').pipe(safeUrlSchema),
  isVisible: z.boolean(),
  openInNewTab: z.boolean(),
})

export const portfolioFormSchema = z.object({
  title: z.string().trim().min(2, 'Project title is required').max(120),
  clientName: z.string().trim().max(120),
  category: z.enum([
    'branding',
    'content-production',
    'video-editing',
    'graphic-designing',
    'social-media-management',
  ]),
  description: z.string().trim().min(6, 'Short description is required').max(1200),
  coverUrl: z.string().trim().min(1, 'Cover image URL is required'),
  coverAlt: z.string().trim().min(2, 'Alt text is required').max(200),
  mediaType: z.enum(['image', 'video']),
  videoUrl: safeUrlSchema.optional().or(z.literal('')),
  externalUrl: safeUrlSchema.optional().or(z.literal('')),
  featured: z.boolean(),
  visible: z.boolean(),
  isPlaceholder: z.boolean(),
})

export const serviceFormSchema = z.object({
  number: z.string().trim().min(1).max(8),
  title: z.string().trim().min(2, 'Service name is required').max(80),
  description: z.string().trim().min(6, 'Summary is required').max(400),
  detailedDescription: z.string().trim().max(1600),
  artworkUrl: z.string().trim().min(1, 'Artwork URL is required'),
  artworkAlt: z.string().trim().max(200),
  ctaLabel: z.string().trim().min(1).max(40),
  ctaHref: safeUrlSchema.optional().or(z.literal('')),
  defaultSurface: z.enum(['dark', 'lavender', 'custom']),
  visible: z.boolean(),
})

export const brandFormSchema = z.object({
  brandName: z.string().trim().min(1, 'Brand name is required').max(80),
  logoUrl: z.string().trim().min(1, 'Logo URL is required'),
  altText: z.string().trim().min(2, 'Alt text is required').max(160),
  websiteUrl: safeUrlSchema.optional().or(z.literal('')),
  visible: z.boolean(),
  isPlaceholder: z.boolean(),
})

export const testimonialFormSchema = z.object({
  clientName: z.string().trim().min(2, 'Client name is required').max(100),
  designation: z.string().trim().max(100),
  companyName: z.string().trim().max(120),
  quote: z.string().trim().min(10, 'Quote must be at least 10 characters').max(1000),
  serviceCategory: z.string().trim().min(1),
  portraitUrl: safeUrlSchema.optional().or(z.literal('')),
  videoUrl: safeUrlSchema.optional().or(z.literal('')),
  approved: z.boolean(),
  visible: z.boolean(),
  isPlaceholder: z.boolean(),
})

export const faqFormSchema = z.object({
  question: z.string().trim().min(4, 'Question is required').max(260),
  answer: z.string().trim().min(4, 'Answer is required').max(1500),
  category: z.string().trim().min(1),
  visible: z.boolean(),
  enabled: z.boolean(),
})

export const seoFormSchema = z.object({
  metaTitle: z.string().trim().min(2, 'Title is required').max(100),
  metaDescription: z.string().trim().max(260),
  canonicalUrl: safeUrlSchema.optional().or(z.literal('')),
  ogTitle: z.string().trim().max(100),
  ogDescription: z.string().trim().max(260),
  robotsIndex: z.boolean(),
})

export const globalThemeFormSchema = z.object({
  studioName: z.string().trim().min(1, 'Studio name is required').max(80),
  contactEmail: z
    .string()
    .trim()
    .email('Enter a valid email')
    .optional()
    .or(z.literal('')),
  containerMaxWidthPx: z
    .number()
    .min(960)
    .max(1920),
  palette: z.object({
    deep: hexColorSchema,
    electric: hexColorSchema,
    violet: hexColorSchema,
    lavender: hexColorSchema,
    coral: hexColorSchema,
    royal: hexColorSchema,
    lime: hexColorSchema,
    ink: hexColorSchema,
    panel: hexColorSchema,
    white: hexColorSchema,
    muted: hexColorSchema,
  }),
})

export const sectionResponsiveSchema = z.object({
  headingSizeScale: z
    .number()
    .min(CMS_CONSTRAINTS.headingScale.min)
    .max(CMS_CONSTRAINTS.headingScale.max),
  paddingTopDesktop: z
    .number()
    .min(CMS_CONSTRAINTS.paddingY.desktop.min)
    .max(CMS_CONSTRAINTS.paddingY.desktop.max),
  paddingBottomDesktop: z
    .number()
    .min(CMS_CONSTRAINTS.paddingY.desktop.min)
    .max(CMS_CONSTRAINTS.paddingY.desktop.max),
  paddingTopMobile: z
    .number()
    .min(CMS_CONSTRAINTS.paddingY.mobile.min)
    .max(CMS_CONSTRAINTS.paddingY.mobile.max),
  paddingBottomMobile: z
    .number()
    .min(CMS_CONSTRAINTS.paddingY.mobile.min)
    .max(CMS_CONSTRAINTS.paddingY.mobile.max),
})
