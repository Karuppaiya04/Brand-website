import {
  defaultBudgetOptions,
  defaultContactFields,
  defaultContactServiceOptions,
  defaultTimelineOptions,
} from '../../data/contactEnquiry'
import { sanitizeSafeUrl } from './trustedBrands.config'
import {
  CMS_CONSTRAINTS,
  type ContactEnquirySectionConfig,
  type ContactFormFieldConfig,
  type ContactMobileBlockKey,
  type ContactSelectionOption,
  type ContactServiceOption,
} from '../../types/cms'

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

const VALID_MOBILE_ORDER: ReadonlyArray<ContactMobileBlockKey> = [
  'heading',
  'artwork',
  'form',
  'contact_info',
]

function normalizeMobileOrder(
  order: ContactMobileBlockKey[] | undefined,
): ContactMobileBlockKey[] {
  const unique = new Set<ContactMobileBlockKey>()
  if (Array.isArray(order)) {
    for (const item of order) {
      if (VALID_MOBILE_ORDER.includes(item)) unique.add(item)
    }
  }
  for (const fallback of VALID_MOBILE_ORDER) unique.add(fallback)
  return Array.from(unique)
}

export const contactEnquiryConfig: ContactEnquirySectionConfig = {
  id: 'contact',
  type: 'contact_cta',
  visible: true,
  displayOrder: 11,
  content: {
    showHeading: true,
    showDescription: true,
    showSupportingStatement: true,
    headingLine1: 'Have something',
    headingLine2: 'in mind?',
    headingHighlight: "Let's talk.",
    description:
      "Send a quick note about what you're building and we'll get right back to you.",
    supportingStatement: 'Looking for a One-Time Strategy Call instead?',
    showServiceSelection: true,
    serviceSelectionMode: 'select',
    serviceSelectPlaceholder: 'Select a service (optional)',
    serviceGroupHeading: 'Service',
    requireAtLeastOneService: false,
    serviceOptions: defaultContactServiceOptions,
    detailsGroupHeading: '',
    enableCountryCodeHint: false,
    fields: defaultContactFields,
    showBudgetGroup: false,
    budgetRequired: false,
    budgetGroupHeading: 'Budget (optional)',
    budgetNote: '',
    budgetCurrencySymbol: '₹',
    budgetOptions: defaultBudgetOptions,
    showTimelineGroup: false,
    timelineRequired: false,
    timelineGroupHeading: 'Preferred project timeline',
    timelineOptions: defaultTimelineOptions,
    descriptionGroupHeading: 'Message',
    descriptionLabel: 'Message',
    descriptionPlaceholder: 'Tell us briefly what you need...',
    descriptionRequired: true,
    descriptionMinLength: 3,
    descriptionMaxLength: 2000,
    showCharCounter: false,
    showAttachmentsGroup: false,
    attachmentsHeading: 'Project brief or reference files (optional)',
    maxAttachments: 3,
    maxAttachmentBytes: 10 * 1024 * 1024,
    allowedFileExtensions: ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'docx'],
    privacyNotice: '',
    privacyPolicyLabel: 'Privacy Policy',
    privacyPolicyUrl: null,
    showConsentCheckbox: false,
    consentLabel:
      'I agree to have this project enquiry reviewed by the studio team.',
    consentRequired: false,
    submitButtonText: 'Send Message',
    loadingButtonText: 'Sending...',
    successHeadline: 'Message sent!',
    successMessage:
      'Thanks for reaching out — your enquiry is now in our studio inbox.',
    errorMessage:
      'Could not send your message right now. Please try again.',
    missingBackendNotice:
      'Download or copy your brief to share it.',
    enableEnquiryForm: true,
    enableBriefDownloadFallback: true,
    showContactInfo: false,
    contactDetails: [],
    socialLinks: [],
  },
  design: {
    visible: true,
    backgroundColor: { kind: 'token', token: 'white' },
    gradientPreset: 'none',
    headingColor: { kind: 'token', token: 'deep' },
    bodyColor: { kind: 'hex', value: '#384374' },
    accentColor: { kind: 'token', token: 'electric' },
    buttonBgColor: { kind: 'token', token: 'electric' },
    buttonTextColor: { kind: 'token', token: 'white' },
    borderColor: { kind: 'hex', value: '#CFD8F6' },
    headingWeight: 700,
    bodyWeight: 500,
    textAlign: 'left',
    maxWidth: 'studio',
    cardSpacingPx: 20,
    borderRadiusPx: 14,
    imageAspectRatio: '4/3',
    columnCount: 2,
    highlightColor: { kind: 'token', token: 'electric' },
    descriptionColor: { kind: 'hex', value: '#384374' },
    dividerColor: { kind: 'hex', value: '#CFD8F6' },
    inputBgColor: { kind: 'hex', value: '#F4F6FF' },
    inputTextColor: { kind: 'token', token: 'deep' },
    inputBorderColor: { kind: 'hex', value: '#C8D2F0' },
    inputFocusColor: { kind: 'token', token: 'electric' },
    placeholderColor: { kind: 'hex', value: '#6572A1' },
    selectedPillBgColor: { kind: 'token', token: 'electric' },
    selectedPillTextColor: { kind: 'token', token: 'white' },
    showArtworkCanvas: true,
    showGeometricAccents: false,
    accentVisibility: {
      triangle: true,
      circle: true,
      semicircle: true,
      square: true,
    },
    allowSimulatedPreviewInDev: false,
  },
  desktop: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 14,
    paddingX: 0,
    paddingTop: 28,
    paddingBottom: 28,
    columns: 2,
    imagePosition: 'left',
    imageAspectRatio: '4/3',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 16,
    animationIntensity: 'standard',
    stickyLeftColumn: true,
    leftColumnWidthPct: 40,
    columnGapPx: 40,
    headingSizePx: 44,
    headingLineHeight: 1.0,
    headingAlign: 'left',
    descriptionSizePx: 14,
    groupHeadingSizePx: 15,
    fieldFontSizePx: 15,
    fieldHeightPx: 46,
    textareaHeightPx: 96,
    submitButtonHeightPx: 48,
    groupSpacingPx: 14,
    fieldSpacingPx: 12,
    artworkSizePx: 32,
  },
  mobile: {
    visible: true,
    headingSizeScale: 1,
    bodySizePx: 14,
    paddingX: 18,
    paddingTop: 22,
    paddingBottom: 24,
    columns: 1,
    imagePosition: 'top',
    imageAspectRatio: '4/3',
    contentAlign: 'left',
    cardWidth: 'wide',
    carouselSpacingPx: 12,
    animationIntensity: 'subtle',
    headingSizePx: 28,
    headingLineHeight: 1.04,
    headingAlign: 'left',
    descriptionSizePx: 14,
    groupHeadingSizePx: 15,
    fieldFontSizePx: 15,
    fieldHeightPx: 44,
    textareaHeightPx: 88,
    submitButtonHeightPx: 46,
    groupSpacingPx: 14,
    fieldSpacingPx: 12,
    pillPaddingY: 6,
    pillPaddingX: 11,
    showArtwork: true,
    artworkSizePx: 30,
    blockOrder: ['heading', 'form', 'artwork', 'contact_info'],
  },
  animation: {
    enabled: true,
    mobileEnabled: true,
    entrancePreset: 'mask-reveal',
    durationSec: 0.75,
    delaySec: 0,
    staggerSec: 0.05,
    parallaxIntensity: 8,
    scrollIntensity: 1,
    marqueeSpeedSec: 24,
    marqueeDirection: 'left',
    carouselAutoplay: false,
    carouselIntervalMs: 5000,
    hoverEffect: 'magnetic',
    enableEntrance: true,
    headingDurationSec: 0.75,
    formStaggerSec: 0.05,
    enableGradientAnimation: true,
    gradientSpeedSec: 16,
    enableGeometricAnimation: true,
    geometricRotationIntensity: 10,
    enablePointerParallax: true,
    pointerIntensityPx: 12,
    enableServiceSparkle: true,
    enableInputFocusAnimation: true,
    enableMagneticSubmit: true,
    enableSuccessAnimation: true,
  },
}

export function sanitizeContactEnquiryConfig(
  raw: ContactEnquirySectionConfig,
): ContactEnquirySectionConfig {
  const c = CMS_CONSTRAINTS.contactEnquiry

  const serviceOptions = [...raw.content.serviceOptions]
    .sort((a, b) => a.order - b.order)
    .map((s, order) => ({
      ...s,
      label: s.label.trim(),
      order,
    }))
    .filter((s) => s.label.length > 0)

  const seenFieldIds = new Set<string>()
  const fields: ContactFormFieldConfig[] = []
  for (const field of [...raw.content.fields].sort((a, b) => a.order - b.order)) {
    const cleanId = field.id.trim()
    const cleanName = field.name.trim()
    if (!cleanId || !cleanName || seenFieldIds.has(cleanId)) continue
    seenFieldIds.add(cleanId)
    fields.push({
      ...field,
      id: cleanId,
      name: cleanName,
      label: field.label.trim() || cleanName,
      placeholder: field.placeholder.trim(),
      order: fields.length,
    })
  }

  const budgetOptions = [...raw.content.budgetOptions]
    .sort((a, b) => a.order - b.order)
    .map((opt, order) => ({ ...opt, label: opt.label.trim(), order }))
    .filter((opt) => opt.label.length > 0)

  const timelineOptions = [...raw.content.timelineOptions]
    .sort((a, b) => a.order - b.order)
    .map((opt, order) => ({ ...opt, label: opt.label.trim(), order }))
    .filter((opt) => opt.label.length > 0)

  return {
    ...raw,
    content: {
      ...raw.content,
      headingLine1: raw.content.headingLine1.trim() || 'Have something',
      headingLine2: raw.content.headingLine2.trim(),
      headingHighlight: raw.content.headingHighlight.trim(),
      description: raw.content.description.trim(),
      supportingStatement: raw.content.supportingStatement.trim(),
      serviceOptions,
      fields,
      budgetOptions,
      timelineOptions,
      descriptionMaxLength: clamp(
        raw.content.descriptionMaxLength,
        c.limits.maxDescriptionChars.min,
        c.limits.maxDescriptionChars.max,
      ),
      maxAttachments: clamp(
        raw.content.maxAttachments,
        c.limits.maxAttachments.min,
        c.limits.maxAttachments.max,
      ),
      maxAttachmentBytes: clamp(
        raw.content.maxAttachmentBytes,
        512 * 1024,
        c.limits.maxAttachmentBytes,
      ),
      privacyPolicyUrl: sanitizeSafeUrl(raw.content.privacyPolicyUrl),
      submitButtonText: raw.content.submitButtonText.trim() || "Prepare brief",
      loadingButtonText: raw.content.loadingButtonText.trim() || 'Sending enquiry...',
      socialLinks: raw.content.socialLinks
        .filter((s) => Boolean(sanitizeSafeUrl(s.href)))
        .map((s) => ({ ...s, href: sanitizeSafeUrl(s.href)! })),
    },
    desktop: {
      ...raw.desktop,
      stickyLeftColumn: raw.desktop.stickyLeftColumn,
      leftColumnWidthPct: clamp(
        raw.desktop.leftColumnWidthPct,
        c.desktop.leftColumnWidthPct.min,
        c.desktop.leftColumnWidthPct.max,
      ),
      columnGapPx: clamp(
        raw.desktop.columnGapPx,
        c.desktop.columnGapPx.min,
        c.desktop.columnGapPx.max,
      ),
      headingSizePx: clamp(
        raw.desktop.headingSizePx,
        c.desktop.headingSizePx.min,
        c.desktop.headingSizePx.max,
      ),
      headingLineHeight: clamp(
        raw.desktop.headingLineHeight,
        c.desktop.headingLineHeight.min,
        c.desktop.headingLineHeight.max,
      ),
      descriptionSizePx: clamp(
        raw.desktop.descriptionSizePx,
        c.desktop.descriptionSizePx.min,
        c.desktop.descriptionSizePx.max,
      ),
      groupHeadingSizePx: clamp(
        raw.desktop.groupHeadingSizePx,
        c.desktop.groupHeadingSizePx.min,
        c.desktop.groupHeadingSizePx.max,
      ),
      fieldFontSizePx: clamp(
        raw.desktop.fieldFontSizePx,
        c.desktop.fieldFontSizePx.min,
        c.desktop.fieldFontSizePx.max,
      ),
      fieldHeightPx: clamp(
        raw.desktop.fieldHeightPx,
        c.desktop.fieldHeightPx.min,
        c.desktop.fieldHeightPx.max,
      ),
      textareaHeightPx: clamp(
        raw.desktop.textareaHeightPx,
        c.desktop.textareaHeightPx.min,
        c.desktop.textareaHeightPx.max,
      ),
      submitButtonHeightPx: clamp(
        raw.desktop.submitButtonHeightPx,
        c.desktop.submitButtonHeightPx.min,
        c.desktop.submitButtonHeightPx.max,
      ),
      groupSpacingPx: clamp(
        raw.desktop.groupSpacingPx,
        c.desktop.groupSpacingPx.min,
        c.desktop.groupSpacingPx.max,
      ),
      fieldSpacingPx: clamp(
        raw.desktop.fieldSpacingPx,
        c.desktop.fieldSpacingPx.min,
        c.desktop.fieldSpacingPx.max,
      ),
      paddingTop: clamp(raw.desktop.paddingTop, c.desktop.paddingY.min, c.desktop.paddingY.max),
      paddingBottom: clamp(
        raw.desktop.paddingBottom,
        c.desktop.paddingY.min,
        c.desktop.paddingY.max,
      ),
      paddingX: clamp(raw.desktop.paddingX, c.desktop.paddingX.min, c.desktop.paddingX.max),
      artworkSizePx: clamp(
        raw.desktop.artworkSizePx,
        c.desktop.artworkSizePx.min,
        c.desktop.artworkSizePx.max,
      ),
    },
    mobile: {
      ...raw.mobile,
      headingSizePx: clamp(
        raw.mobile.headingSizePx,
        c.mobile.headingSizePx.min,
        c.mobile.headingSizePx.max,
      ),
      headingLineHeight: clamp(
        raw.mobile.headingLineHeight,
        c.mobile.headingLineHeight.min,
        c.mobile.headingLineHeight.max,
      ),
      descriptionSizePx: clamp(
        raw.mobile.descriptionSizePx,
        c.mobile.descriptionSizePx.min,
        c.mobile.descriptionSizePx.max,
      ),
      groupHeadingSizePx: clamp(
        raw.mobile.groupHeadingSizePx,
        c.mobile.groupHeadingSizePx.min,
        c.mobile.groupHeadingSizePx.max,
      ),
      fieldFontSizePx: clamp(
        raw.mobile.fieldFontSizePx,
        c.mobile.fieldFontSizePx.min,
        c.mobile.fieldFontSizePx.max,
      ),
      fieldHeightPx: clamp(
        raw.mobile.fieldHeightPx,
        c.mobile.fieldHeightPx.min,
        c.mobile.fieldHeightPx.max,
      ),
      textareaHeightPx: clamp(
        raw.mobile.textareaHeightPx,
        c.mobile.textareaHeightPx.min,
        c.mobile.textareaHeightPx.max,
      ),
      submitButtonHeightPx: clamp(
        raw.mobile.submitButtonHeightPx,
        c.mobile.submitButtonHeightPx.min,
        c.mobile.submitButtonHeightPx.max,
      ),
      groupSpacingPx: clamp(
        raw.mobile.groupSpacingPx,
        c.mobile.groupSpacingPx.min,
        c.mobile.groupSpacingPx.max,
      ),
      fieldSpacingPx: clamp(
        raw.mobile.fieldSpacingPx,
        c.mobile.fieldSpacingPx.min,
        c.mobile.fieldSpacingPx.max,
      ),
      paddingTop: clamp(raw.mobile.paddingTop, c.mobile.paddingY.min, c.mobile.paddingY.max),
      paddingBottom: clamp(
        raw.mobile.paddingBottom,
        c.mobile.paddingY.min,
        c.mobile.paddingY.max,
      ),
      paddingX: clamp(raw.mobile.paddingX, c.mobile.paddingX.min, c.mobile.paddingX.max),
      artworkSizePx: clamp(
        raw.mobile.artworkSizePx,
        c.mobile.artworkSizePx.min,
        c.mobile.artworkSizePx.max,
      ),
      blockOrder: normalizeMobileOrder(raw.mobile.blockOrder),
    },
    animation: {
      ...raw.animation,
      headingDurationSec: clamp(
        raw.animation.headingDurationSec,
        c.animation.headingDurationSec.min,
        c.animation.headingDurationSec.max,
      ),
      formStaggerSec: clamp(
        raw.animation.formStaggerSec,
        c.animation.formStaggerSec.min,
        c.animation.formStaggerSec.max,
      ),
      gradientSpeedSec: clamp(
        raw.animation.gradientSpeedSec,
        c.animation.gradientSpeedSec.min,
        c.animation.gradientSpeedSec.max,
      ),
      geometricRotationIntensity: clamp(
        raw.animation.geometricRotationIntensity,
        c.animation.geometricRotationIntensity.min,
        c.animation.geometricRotationIntensity.max,
      ),
      pointerIntensityPx: clamp(
        raw.animation.pointerIntensityPx,
        c.animation.pointerIntensityPx.min,
        c.animation.pointerIntensityPx.max,
      ),
    },
  }
}

/* Repeatable CMS Mutators for Future Admin Theme Editor */

export function addContactField(
  config: ContactEnquirySectionConfig,
  field: Omit<ContactFormFieldConfig, 'order'>,
): ContactEnquirySectionConfig {
  if (config.content.fields.some((f) => f.id === field.id)) {
    return config
  }
  return sanitizeContactEnquiryConfig({
    ...config,
    content: {
      ...config.content,
      fields: [
        ...config.content.fields,
        { ...field, order: config.content.fields.length },
      ],
    },
  })
}

export function updateContactField(
  config: ContactEnquirySectionConfig,
  fieldId: string,
  patch: Partial<ContactFormFieldConfig>,
): ContactEnquirySectionConfig {
  return sanitizeContactEnquiryConfig({
    ...config,
    content: {
      ...config.content,
      fields: config.content.fields.map((f) =>
        f.id === fieldId ? { ...f, ...patch } : f,
      ),
    },
  })
}

export function deleteContactField(
  config: ContactEnquirySectionConfig,
  fieldId: string,
): ContactEnquirySectionConfig {
  return sanitizeContactEnquiryConfig({
    ...config,
    content: {
      ...config.content,
      fields: config.content.fields
        .filter((f) => f.id !== fieldId)
        .map((f, order) => ({ ...f, order })),
    },
  })
}

export function duplicateContactField(
  config: ContactEnquirySectionConfig,
  fieldId: string,
): ContactEnquirySectionConfig {
  const idx = config.content.fields.findIndex((f) => f.id === fieldId)
  if (idx < 0) return config
  const src = config.content.fields[idx]
  const stamp = Date.now()
  const clone: ContactFormFieldConfig = {
    ...src,
    id: `${src.id}-copy-${stamp}`,
    name: `${src.name}_copy_${stamp}`,
    label: `${src.label} (Copy)`,
    order: idx + 1,
  }
  const next = [...config.content.fields]
  next.splice(idx + 1, 0, clone)
  return sanitizeContactEnquiryConfig({
    ...config,
    content: {
      ...config.content,
      fields: next.map((f, order) => ({ ...f, order })),
    },
  })
}

export function reorderContactFields(
  config: ContactEnquirySectionConfig,
  orderedIds: string[],
): ContactEnquirySectionConfig {
  const map = new Map(config.content.fields.map((f) => [f.id, f]))
  const next: ContactFormFieldConfig[] = []
  for (const id of orderedIds) {
    const match = map.get(id)
    if (match) next.push(match)
  }
  for (const f of config.content.fields) {
    if (!orderedIds.includes(f.id)) next.push(f)
  }
  return sanitizeContactEnquiryConfig({
    ...config,
    content: {
      ...config.content,
      fields: next.map((f, order) => ({ ...f, order })),
    },
  })
}

export function addContactServiceOption(
  config: ContactEnquirySectionConfig,
  option: Omit<ContactServiceOption, 'order'>,
): ContactEnquirySectionConfig {
  return sanitizeContactEnquiryConfig({
    ...config,
    content: {
      ...config.content,
      serviceOptions: [
        ...config.content.serviceOptions,
        { ...option, order: config.content.serviceOptions.length },
      ],
    },
  })
}

export function deleteContactServiceOption(
  config: ContactEnquirySectionConfig,
  optionId: string,
): ContactEnquirySectionConfig {
  return sanitizeContactEnquiryConfig({
    ...config,
    content: {
      ...config.content,
      serviceOptions: config.content.serviceOptions
        .filter((s) => s.id !== optionId)
        .map((s, order) => ({ ...s, order })),
    },
  })
}

export function addBudgetOption(
  config: ContactEnquirySectionConfig,
  option: Omit<ContactSelectionOption, 'order'>,
): ContactEnquirySectionConfig {
  return sanitizeContactEnquiryConfig({
    ...config,
    content: {
      ...config.content,
      budgetOptions: [
        ...config.content.budgetOptions,
        { ...option, order: config.content.budgetOptions.length },
      ],
    },
  })
}

export function deleteBudgetOption(
  config: ContactEnquirySectionConfig,
  optionId: string,
): ContactEnquirySectionConfig {
  return sanitizeContactEnquiryConfig({
    ...config,
    content: {
      ...config.content,
      budgetOptions: config.content.budgetOptions
        .filter((o) => o.id !== optionId)
        .map((o, order) => ({ ...o, order })),
    },
  })
}
