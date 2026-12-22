import { Check, ChevronDown, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { ContactServiceOption } from '../../../types/cms'

interface ServiceSelectionProps {
  visible?: boolean
  mode?: 'select' | 'pills'
  placeholder?: string
  heading: string
  options: ContactServiceOption[]
  selectedSlugs: string[]
  enableSparkle: boolean
  enableFocusAnimation?: boolean
  error?: string
  onToggleService: (slug: string) => void
  onSelectSingleService?: (slug: string) => void
}

export function ServiceSelection({
  visible = true,
  mode = 'select',
  placeholder = 'Select a service (optional)',
  heading,
  options,
  selectedSlugs,
  enableSparkle,
  enableFocusAnimation = true,
  error,
  onToggleService,
  onSelectSingleService,
}: ServiceSelectionProps) {
  const [burstSlug, setBurstSlug] = useState<string | null>(null)
  if (!visible) return null

  const activeOptions = options.filter((o) => o.enabled)
  if (activeOptions.length === 0) return null

  if (mode === 'select') {
    const selectedValue = selectedSlugs[0] ?? ''
    const selectId = 'ct-service-select'
    return (
      <div
        className={[
          'ct-field-wrap',
          'is-desktop-full',
          selectedValue ? 'has-value' : '',
          error ? 'has-error' : '',
          enableFocusAnimation ? 'has-focus-anim' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        data-ct-form-group
      >
        <label htmlFor={selectId} className="ct-field-label">
          <span>{heading}</span>
        </label>

        <div className="ct-input-shell ct-select-shell">
          <select
            id={selectId}
            name="service"
            value={selectedValue}
            data-ct-service-select
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'ct-error-services' : undefined}
            className="ct-input ct-select"
            onChange={(e) => {
              const next = e.target.value
              if (onSelectSingleService) {
                onSelectSingleService(next)
              } else if (next) {
                onToggleService(next)
              }
            }}
          >
            <option value="">{placeholder}</option>
            {activeOptions.map((option) => (
              <option key={option.id} value={option.slug}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} className="ct-select-chevron" aria-hidden="true" />
          <span className="ct-input-focus-bar" aria-hidden="true" />
        </div>

        {error && (
          <p id="ct-error-services" className="ct-field-error" role="alert">
            {error}
          </p>
        )}
      </div>
    )
  }

  const handleClick = (slug: string, wasSelected: boolean) => {
    onToggleService(slug)
    if (enableSparkle && !wasSelected) {
      setBurstSlug(slug)
      window.setTimeout(() => {
        setBurstSlug((prev) => (prev === slug ? null : prev))
      }, 480)
    }
  }

  return (
    <fieldset
      className="ct-form-group"
      data-ct-form-group
      aria-describedby={error ? 'ct-error-services' : undefined}
    >
      {heading && <legend className="ct-group-heading">{heading}</legend>}

      <div className="ct-pills-wrap" role="group" aria-label="Agency services">
        {activeOptions.map((option) => {
          const isSelected = selectedSlugs.includes(option.slug)
          const showSparkle = burstSlug === option.slug
          return (
            <button
              key={option.id}
              type="button"
              className={[
                'ct-pill-btn',
                'is-service-pill',
                isSelected ? 'is-selected' : '',
                option.isFallbackOption ? 'is-fallback-option' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-pressed={isSelected}
              data-ct-service-slug={option.slug}
              onClick={() => handleClick(option.slug, isSelected)}
            >
              {isSelected && (
                <span className="ct-pill-check" aria-hidden="true">
                  <Check size={14} strokeWidth={2.6} />
                </span>
              )}
              <span>{option.label}</span>
              {showSparkle && (
                <span className="ct-pill-sparkle" aria-hidden="true">
                  <Sparkles size={13} />
                </span>
              )}
            </button>
          )
        })}
      </div>

      {error && (
        <p id="ct-error-services" className="ct-field-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}
