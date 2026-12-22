import type {
  ContactCtaSectionContent,
  ContactFormFieldConfig,
} from '../types/cms'

export interface ContactFormState {
  selectedServices: string[]
  fieldValues: Record<string, string>
  checkboxValues: Record<string, boolean>
  budget: string
  timeline: string
  projectDescription: string
  attachments: File[]
  consentAccepted: boolean
  honeypot: string
}

export type ContactValidationErrors = Record<string, string>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_ALLOWED_RE = /^[+\d][\d\s().-]{6,22}$/
const DOMAIN_OR_URL_RE = /^(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:[/?#][^\s]*)?$/

export function normalizeWebsiteUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return null

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`

  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
    return parsed.href
  } catch {
    return null
  }
}

export function validateSingleField(
  field: ContactFormFieldConfig,
  rawValue: string,
): string | null {
  const trimmed = rawValue.trim()

  if (field.required && !trimmed) {
    return `Please enter your ${field.label.toLowerCase()}.`
  }

  if (!trimmed) return null

  if (field.maxLength && trimmed.length > field.maxLength) {
    return `${field.label} must be ${field.maxLength} characters or fewer.`
  }

  if (field.type === 'email' && !EMAIL_RE.test(trimmed)) {
    return 'Please enter a valid email address.'
  }

  if (field.type === 'tel') {
    const digitCount = trimmed.replace(/\D/g, '').length
    if (!PHONE_ALLOWED_RE.test(trimmed) || digitCount < 7 || digitCount > 15) {
      return 'Please enter a valid phone number with 7–15 digits.'
    }
  }

  if (field.type === 'url') {
    const valid = DOMAIN_OR_URL_RE.test(trimmed) && normalizeWebsiteUrl(trimmed) !== null
    if (!valid) {
      return 'Please enter a valid website or social profile URL (e.g. https://brand.com).'
    }
  }

  return null
}

export function validateAttachmentList(
  files: File[],
  maxFiles: number,
  maxBytes: number,
  allowedExtensions: string[],
): string | null {
  if (files.length === 0) return null
  if (files.length > maxFiles) {
    return `You can attach up to ${maxFiles} files.`
  }

  const normalizedExts = new Set(allowedExtensions.map((e) => e.toLowerCase()))

  for (const file of files) {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    if (!normalizedExts.has(ext)) {
      return `Unsupported file type (${file.name}). Allowed: ${allowedExtensions.join(', ').toUpperCase()}.`
    }
    if (file.size > maxBytes) {
      const mb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10
      return `${file.name} exceeds the ${mb} MB size limit.`
    }
  }

  return null
}

export function validateContactForm(
  state: ContactFormState,
  content: ContactCtaSectionContent,
): ContactValidationErrors {
  const errors: ContactValidationErrors = {}

  const activeServices = content.serviceOptions.filter((s) => s.enabled)
  if (
    content.requireAtLeastOneService &&
    activeServices.length > 0 &&
    state.selectedServices.length === 0
  ) {
    errors.services = 'Please select at least one service or choose Not sure yet.'
  }

  const activeFields = content.fields.filter((f) => f.enabled && f.visible)
  for (const field of activeFields) {
    if (field.type === 'checkbox') {
      if (field.required && !state.checkboxValues[field.name]) {
        errors[`field_${field.name}`] = `${field.label} is required.`
      }
      continue
    }
    const err = validateSingleField(field, state.fieldValues[field.name] ?? '')
    if (err) {
      errors[`field_${field.name}`] = err
    }
  }

  if (
    content.showBudgetGroup &&
    content.budgetRequired &&
    !state.budget.trim()
  ) {
    errors.budget = 'Please choose an estimated project budget.'
  }

  if (
    content.showTimelineGroup &&
    content.timelineRequired &&
    !state.timeline.trim()
  ) {
    errors.timeline = 'Please choose a preferred project timeline.'
  }

  const descTrimmed = state.projectDescription.trim()
  if (content.descriptionRequired && !descTrimmed) {
    errors.projectDescription = 'Please tell us briefly about your project.'
  } else if (
    descTrimmed.length > 0 &&
    descTrimmed.length < content.descriptionMinLength
  ) {
    errors.projectDescription = `Please enter at least ${content.descriptionMinLength} characters describing your project.`
  } else if (descTrimmed.length > content.descriptionMaxLength) {
    errors.projectDescription = `Project description must be ${content.descriptionMaxLength} characters or fewer.`
  }

  if (content.showAttachmentsGroup) {
    const attErr = validateAttachmentList(
      state.attachments,
      content.maxAttachments,
      content.maxAttachmentBytes,
      content.allowedFileExtensions,
    )
    if (attErr) errors.attachments = attErr
  }

  if (
    content.showConsentCheckbox &&
    content.consentRequired &&
    !state.consentAccepted
  ) {
    errors.consent = 'Please confirm enquiry review consent before submitting.'
  }

  return errors
}
