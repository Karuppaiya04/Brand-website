import { Check } from 'lucide-react'
import type { ContactSelectionOption } from '../../../types/cms'

interface SelectionGroupProps {
  idPrefix: string
  heading: string
  note?: string
  options: ContactSelectionOption[]
  selectedValue: string
  required: boolean
  error?: string
  onSelect: (value: string) => void
}

function PillRadioGroup({
  idPrefix,
  heading,
  note,
  options,
  selectedValue,
  required,
  error,
  onSelect,
}: SelectionGroupProps) {
  const activeOptions = options.filter((o) => o.enabled)
  if (activeOptions.length === 0) return null

  return (
    <fieldset
      className="ct-form-group"
      data-ct-form-group
      aria-required={required}
      aria-describedby={error ? `ct-error-${idPrefix}` : undefined}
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
          const isSelected = selectedValue === option.value
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`ct-pill-btn${isSelected ? ' is-selected' : ''}`}
              data-ct-option-value={option.value}
              onClick={() => onSelect(isSelected && !required ? '' : option.value)}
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

      {note && <p className="ct-group-note">{note}</p>}

      {error && (
        <p id={`ct-error-${idPrefix}`} className="ct-field-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}

interface BudgetSelectionProps {
  visible: boolean
  heading: string
  note: string
  options: ContactSelectionOption[]
  selectedBudget: string
  required: boolean
  error?: string
  onSelectBudget: (value: string) => void
}

export function BudgetSelection({
  visible,
  heading,
  note,
  options,
  selectedBudget,
  required,
  error,
  onSelectBudget,
}: BudgetSelectionProps) {
  if (!visible) return null

  return (
    <PillRadioGroup
      idPrefix="budget"
      heading={heading}
      note={note}
      options={options}
      selectedValue={selectedBudget}
      required={required}
      error={error}
      onSelect={onSelectBudget}
    />
  )
}
