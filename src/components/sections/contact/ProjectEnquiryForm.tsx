import {
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type Ref,
} from 'react'
import {
  buildEnquiryBriefText,
  createEnquiryId,
  submitProjectEnquiry,
  type EnquirySubmissionResult,
  type ProjectEnquiryPayload,
} from '../../../services/enquiryService'
import type { ContactEnquirySectionConfig } from '../../../types/cms'
import {
  normalizeWebsiteUrl,
  validateContactForm,
  validateSingleField,
  type ContactFormState,
  type ContactValidationErrors,
} from '../../../utils/enquiryValidation'
import { BudgetSelection } from './BudgetSelection'
import { DynamicFormField } from './DynamicFormField'
import {
  EnquirySubmissionStatus,
  type ContactFormOutcome,
} from './EnquirySubmissionStatus'
import { EnquirySubmitButton } from './EnquirySubmitButton'
import { ProjectAttachmentUpload } from './ProjectAttachmentUpload'
import { ProjectDescription } from './ProjectDescription'
import { ServiceSelection } from './ServiceSelection'
import { TimelineSelection } from './TimelineSelection'

export interface ProjectEnquiryFormHandle {
  bookStrategyCall: () => void
}

interface ProjectEnquiryFormProps {
  content: ContactEnquirySectionConfig['content']
  design: ContactEnquirySectionConfig['design']
  animation: ContactEnquirySectionConfig['animation']
  actionsRef?: Ref<ProjectEnquiryFormHandle>
  customSubmitHandler?: (
    payload: ProjectEnquiryPayload,
  ) => Promise<EnquirySubmissionResult>
  forceProductionMode?: boolean
  onConfirmedSuccessVisual?: () => void
}

function buildInitialState(
  content: ContactEnquirySectionConfig['content'],
): ContactFormState {
  const preselectedServices = content.serviceOptions
    .filter((s) => s.enabled && s.preselected)
    .map((s) => s.slug)

  const fieldValues: Record<string, string> = {}
  const checkboxValues: Record<string, boolean> = {}
  for (const field of content.fields) {
    if (field.type === 'checkbox') {
      checkboxValues[field.name] = false
    } else {
      fieldValues[field.name] = field.defaultValue ?? ''
    }
  }

  return {
    selectedServices: preselectedServices,
    fieldValues,
    checkboxValues,
    budget: '',
    timeline: '',
    projectDescription: '',
    attachments: [],
    consentAccepted: false,
    honeypot: '',
  }
}

export function ProjectEnquiryForm({
  content,
  design,
  animation,
  actionsRef,
  customSubmitHandler,
  forceProductionMode = false,
  onConfirmedSuccessVisual,
}: ProjectEnquiryFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const [formState, setFormState] = useState<ContactFormState>(() =>
    buildInitialState(content),
  )
  const [errors, setErrors] = useState<ContactValidationErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [outcome, setOutcome] = useState<ContactFormOutcome>({ kind: 'idle' })

  useImperativeHandle(actionsRef, () => ({
    bookStrategyCall: () => {
      setFormState((prev) => ({
        ...prev,
        projectDescription: prev.projectDescription.trim()
          ? prev.projectDescription
          : 'Looking to book a 1:1 Strategy Call with ICS — ',
      }))
      const msgEl = formRef.current?.querySelector<HTMLTextAreaElement>(
        '#ct-input-project-description',
      )
      msgEl?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      msgEl?.focus({ preventScroll: true })
    },
  }), [])
  const [lastValidatedPayload, setLastValidatedPayload] =
    useState<ProjectEnquiryPayload | null>(null)

  const activeFields = useMemo(
    () =>
      content.fields
        .filter((f) => f.enabled && f.visible)
        .sort((a, b) => a.order - b.order),
    [content.fields],
  )

  useEffect(() => {
    const onPreselect = (event: Event) => {
      const slug = (event as CustomEvent<{ slug?: string }>).detail?.slug
      if (!slug) return
      setFormState((prev) => ({
        ...prev,
        selectedServices:
          content.serviceSelectionMode === 'pills'
            ? prev.selectedServices.includes(slug)
              ? prev.selectedServices
              : [...prev.selectedServices, slug]
            : [slug],
      }))
    }
    window.addEventListener('ics:preselect-service', onPreselect)
    return () => window.removeEventListener('ics:preselect-service', onPreselect)
  }, [content.serviceSelectionMode])

  if (!content.enableEnquiryForm) return null

  const clearFieldError = (errorKey: string) => {
    setErrors((prev) => {
      if (!prev[errorKey]) return prev
      const next = { ...prev }
      delete next[errorKey]
      return next
    })
  }

  const handleToggleService = (slug: string) => {
    clearFieldError('services')
    setFormState((prev) => {
      const exists = prev.selectedServices.includes(slug)
      const nextServices = exists
        ? prev.selectedServices.filter((s) => s !== slug)
        : [...prev.selectedServices, slug]
      return { ...prev, selectedServices: nextServices }
    })
  }

  const handleFieldValue = (name: string, nextValue: string) => {
    clearFieldError(`field_${name}`)
    setFormState((prev) => ({
      ...prev,
      fieldValues: { ...prev.fieldValues, [name]: nextValue },
    }))
  }

  const handleFieldBlur = (name: string) => {
    const field = activeFields.find((f) => f.name === name)
    if (!field || field.type === 'checkbox') return
    const val = formState.fieldValues[name] ?? ''
    if (!val.trim() && !field.required) return
    const err = validateSingleField(field, val)
    if (err) {
      setErrors((prev) => ({ ...prev, [`field_${name}`]: err }))
    }
  }

  const buildPayloadFromState = (): ProjectEnquiryPayload => {
    const extraFields: Record<string, string | boolean> = {}
    const coreNames = new Set([
      'fullName',
      'email',
      'company',
      'phone',
      'websiteUrl',
    ])
    for (const f of activeFields) {
      if (!coreNames.has(f.name)) {
        extraFields[f.name] =
          f.type === 'checkbox'
            ? Boolean(formState.checkboxValues[f.name])
            : (formState.fieldValues[f.name] ?? '').trim()
      }
    }

    const rawWebsite = (formState.fieldValues.websiteUrl ?? '').trim()
    return {
      enquiryId: createEnquiryId(),
      fullName: (formState.fieldValues.fullName ?? '').trim(),
      email: (formState.fieldValues.email ?? '').trim(),
      phoneNumber: (formState.fieldValues.phone ?? '').trim() || null,
      companyName: (formState.fieldValues.company ?? '').trim() || null,
      websiteUrl: rawWebsite ? (normalizeWebsiteUrl(rawWebsite) ?? rawWebsite) : null,
      selectedServices: [...formState.selectedServices],
      estimatedBudget: formState.budget || null,
      preferredTimeline: formState.timeline || null,
      projectDescription: formState.projectDescription.trim(),
      attachments: formState.attachments.map((f) => ({
        fileName: f.name,
        sizeBytes: f.size,
        mimeType: f.type || 'application/octet-stream',
      })),
      extraFields,
      consentAccepted: content.showConsentCheckbox
        ? formState.consentAccepted
        : null,
      submittedAt: new Date().toISOString(),
      status: 'new',
    }
  }

  const focusFirstInvalidControl = (validationErrors: ContactValidationErrors) => {
    const form = formRef.current
    if (!form) return
    const firstKey = Object.keys(validationErrors)[0]
    if (!firstKey) return

    if (firstKey === 'services') {
      ;(
        form.querySelector<HTMLSelectElement>('[data-ct-service-select]') ??
        form.querySelector<HTMLButtonElement>('[data-ct-service-slug]')
      )?.focus()
      return
    }
    if (firstKey.startsWith('field_')) {
      const name = firstKey.slice('field_'.length)
      form.querySelector<HTMLElement>(`[name="${name}"]`)?.focus()
      return
    }
    if (firstKey === 'budget') {
      form.querySelector<HTMLButtonElement>('[data-ct-option-value]')?.focus()
      return
    }
    if (firstKey === 'timeline') {
      form.querySelector<HTMLButtonElement>('[data-ct-timeline-value]')?.focus()
      return
    }
    if (firstKey === 'projectDescription') {
      form.querySelector<HTMLTextAreaElement>('[name="projectDescription"]')?.focus()
      return
    }
    if (firstKey === 'consent') {
      form.querySelector<HTMLInputElement>('#ct-consent-checkbox')?.focus()
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const validationErrors = validateContactForm(formState, content)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      window.requestAnimationFrame(() => focusFirstInvalidControl(validationErrors))
      return
    }

    setErrors({})
    setOutcome({ kind: 'idle' })
    setIsSubmitting(true)

    const payload = buildPayloadFromState()
    setLastValidatedPayload(payload)

    const result = await submitProjectEnquiry(payload, {
      allowSimulatedPreviewInDev: design.allowSimulatedPreviewInDev,
      isDev: forceProductionMode ? false : import.meta.env.DEV,
      honeypotValue: formState.honeypot,
      customSubmitHandler,
    })

    setIsSubmitting(false)

    if (result.ok) {
      if (result.mode === 'live') {
        setOutcome({ kind: 'confirmed', enquiryId: result.enquiryId })
        setFormState(buildInitialState(content))
        onConfirmedSuccessVisual?.()
      } else {
        setOutcome({ kind: 'dev_simulated', enquiryId: result.enquiryId })
        onConfirmedSuccessVisual?.()
      }
      return
    }

    if (result.mode === 'no_backend') {
      setOutcome({ kind: 'no_backend', notice: content.missingBackendNotice })
      return
    }

    setOutcome({
      kind: 'error',
      message: result.message || content.errorMessage,
    })
  }

  const handleDownloadBrief = () => {
    const payload = lastValidatedPayload ?? buildPayloadFromState()
    const text = buildEnquiryBriefText(payload)
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'project-enquiry-brief.txt'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const handleCopyBrief = async () => {
    const payload = lastValidatedPayload ?? buildPayloadFromState()
    const text = buildEnquiryBriefText(payload)
    if (!navigator.clipboard?.writeText) return false
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      return false
    }
  }

  return (
    <form
      ref={formRef}
      className="ct-form"
      noValidate
      onSubmit={(e) => void handleSubmit(e)}
    >
      {/* Hidden anti-spam honeypot field */}
      <div className="ct-honeypot" aria-hidden="true">
        <label htmlFor="ct-hp-website">Company verification URL</label>
        <input
          id="ct-hp-website"
          name="companyWebsiteConfirm"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={formState.honeypot}
          onChange={(e) =>
            setFormState((prev) => ({ ...prev, honeypot: e.target.value }))
          }
        />
      </div>

      <fieldset className="ct-form-group" data-ct-form-group>
        {content.detailsGroupHeading && (
          <legend className="ct-group-heading">{content.detailsGroupHeading}</legend>
        )}

        <div className="ct-fields-grid">
          {activeFields.map((field) => (
            <DynamicFormField
              key={field.id}
              field={field}
              value={formState.fieldValues[field.name] ?? ''}
              checked={Boolean(formState.checkboxValues[field.name])}
              error={errors[`field_${field.name}`]}
              enableFocusAnimation={animation.enableInputFocusAnimation}
              onChangeValue={handleFieldValue}
              onChangeCheckbox={(name, nextChecked) => {
                clearFieldError(`field_${name}`)
                setFormState((prev) => ({
                  ...prev,
                  checkboxValues: { ...prev.checkboxValues, [name]: nextChecked },
                }))
              }}
              onBlurField={handleFieldBlur}
            />
          ))}
        </div>
      </fieldset>

      <ServiceSelection
        visible={content.showServiceSelection ?? true}
        mode={content.serviceSelectionMode ?? 'select'}
        placeholder={content.serviceSelectPlaceholder}
        heading={content.serviceGroupHeading}
        options={content.serviceOptions}
        selectedSlugs={formState.selectedServices}
        enableSparkle={animation.enableServiceSparkle}
        enableFocusAnimation={animation.enableInputFocusAnimation}
        error={errors.services}
        onToggleService={handleToggleService}
        onSelectSingleService={(slug) => {
          clearFieldError('services')
          setFormState((prev) => ({
            ...prev,
            selectedServices: slug ? [slug] : [],
          }))
        }}
      />

      <BudgetSelection
        visible={content.showBudgetGroup}
        heading={content.budgetGroupHeading}
        note={content.budgetNote}
        options={content.budgetOptions}
        selectedBudget={formState.budget}
        required={content.budgetRequired}
        error={errors.budget}
        onSelectBudget={(val) => {
          clearFieldError('budget')
          setFormState((prev) => ({ ...prev, budget: val }))
        }}
      />

      <TimelineSelection
        visible={content.showTimelineGroup}
        heading={content.timelineGroupHeading}
        options={content.timelineOptions}
        selectedTimeline={formState.timeline}
        required={content.timelineRequired}
        error={errors.timeline}
        onSelectTimeline={(val) => {
          clearFieldError('timeline')
          setFormState((prev) => ({ ...prev, timeline: val }))
        }}
      />

      <ProjectDescription
        heading={content.descriptionGroupHeading}
        label={content.descriptionLabel}
        placeholder={content.descriptionPlaceholder}
        value={formState.projectDescription}
        required={content.descriptionRequired}
        maxLength={content.descriptionMaxLength}
        showCharCounter={content.showCharCounter}
        error={errors.projectDescription}
        enableFocusAnimation={animation.enableInputFocusAnimation}
        onChange={(nextVal) => {
          clearFieldError('projectDescription')
          setFormState((prev) => ({ ...prev, projectDescription: nextVal }))
        }}
      />

      <ProjectAttachmentUpload
        visible={content.showAttachmentsGroup}
        heading={content.attachmentsHeading}
        files={formState.attachments}
        maxFiles={content.maxAttachments}
        maxBytes={content.maxAttachmentBytes}
        allowedExtensions={content.allowedFileExtensions}
        error={errors.attachments}
        onUpdateFiles={(files) => {
          clearFieldError('attachments')
          setFormState((prev) => ({ ...prev, attachments: files }))
        }}
      />

      <div className="ct-submit-zone" data-ct-entrance="submit-zone">
        {content.showConsentCheckbox && (
          <div className="ct-consent-row">
            <label htmlFor="ct-consent-checkbox" className="ct-checkbox-label">
              <input
                id="ct-consent-checkbox"
                type="checkbox"
                className="ct-checkbox-input"
                checked={formState.consentAccepted}
                aria-invalid={Boolean(errors.consent)}
                onChange={(e) => {
                  clearFieldError('consent')
                  setFormState((prev) => ({
                    ...prev,
                    consentAccepted: e.target.checked,
                  }))
                }}
              />
              <span>
                {content.consentLabel}
                {content.consentRequired && (
                  <span className="ct-required-dot"> *</span>
                )}
              </span>
            </label>
            {errors.consent && (
              <p className="ct-field-error" role="alert">
                {errors.consent}
              </p>
            )}
          </div>
        )}

        <EnquirySubmitButton
          label={content.submitButtonText}
          loadingLabel={content.loadingButtonText}
          isSubmitting={isSubmitting}
        />

        {(content.privacyNotice || content.privacyPolicyUrl) && (
          <p className="ct-privacy-notice">
            {content.privacyNotice}{' '}
            {content.privacyPolicyUrl && (
              <a
                href={content.privacyPolicyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ct-privacy-link"
              >
                {content.privacyPolicyLabel}
              </a>
            )}
          </p>
        )}

        <EnquirySubmissionStatus
          outcome={outcome}
          successHeadline={content.successHeadline}
          successMessage={content.successMessage}
          enableBriefDownloadFallback={content.enableBriefDownloadFallback}
          hasBriefData={Boolean(lastValidatedPayload || formState.projectDescription)}
          onDownloadBrief={handleDownloadBrief}
          onCopyBrief={handleCopyBrief}
          onResetOutcome={() => {
            setOutcome({ kind: 'idle' })
          }}
        />
      </div>
    </form>
  )
}
