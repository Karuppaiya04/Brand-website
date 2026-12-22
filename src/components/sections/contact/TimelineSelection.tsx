import { Check } from 'lucide-react'
import type { ContactSelectionOption } from '../../../types/cms'

interface TimelineSelectionProps {
  visible: boolean
  heading: string
  options: ContactSelectionOption[]
  selectedTimeline: string
  required: boolean
  error?: string
  onSelectTimeline: (value: string) => void
}

export function TimelineSelection({
  visible,
  heading,
  options,
  selectedTimeline,
  required,
  error,
  onSelectTimeline,
}: TimelineSelectionProps) {
  if (!visible) return null
  const activeOptions = options.filter((o) => o.enabled)
  if (activeOptions.length === 0) return null

  return (
    <fieldset
      className="ct-form-group"
      data-ct-form-group
      aria-required={required}
      aria-describedby={error ? 'ct-error-timeline' : undefined}
    >
      <legend className="ct-group-heading">
        {heading}
        {required && (
          <span className="ct-required-dot" aria-hidden="true">
            *
          </span>
        )}
      </legend>

      <div className="ct-pills-wrap" role="radiogroup" aria-label={heading}>
        {activeOptions.map((option) => {
          const isSelected = selectedTimeline === option.value
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`ct-pill-btn${isSelected ? ' is-selected' : ''}`}
              data-ct-timeline-value={option.value}
              onClick={() =>
                onSelectTimeline(isSelected && !required ? '' : option.value)
              }
            >
              {isSelected && (
                <span className="ct-pill-check" aria-hidden="true">
                  <Check size={14} strokeWidth={2.6} />
                </span>
              )}
              <span>{option.label}</span>
            </button>
          )
        })}
      </div>

      {error && (
        <p id="ct-error-timeline" className="ct-field-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}
