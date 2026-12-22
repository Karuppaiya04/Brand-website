import type { ContactFormFieldConfig } from '../../../types/cms'

interface DynamicFormFieldProps {
  field: ContactFormFieldConfig
  value: string
  checked?: boolean
  error?: string
  enableFocusAnimation: boolean
  onChangeValue: (name: string, nextValue: string) => void
  onChangeCheckbox?: (name: string, nextChecked: boolean) => void
  onBlurField?: (name: string) => void
}

export function DynamicFormField({
  field,
  value,
  checked = false,
  error,
  enableFocusAnimation,
  onChangeValue,
  onChangeCheckbox,
  onBlurField,
}: DynamicFormFieldProps) {
  const inputId = `ct-input-${field.id}`
  const errorId = `ct-err-${field.id}`
  const hasValue = value.trim().length > 0

  if (field.type === 'checkbox') {
    return (
      <div
        className={[
          'ct-field-wrap',
          'is-checkbox-field',
          field.desktopWidth === 'full' ? 'is-desktop-full' : 'is-desktop-half',
          field.mobileWidth === 'full' ? 'is-mobile-full' : 'is-mobile-half',
        ].join(' ')}
      >
        <label htmlFor={inputId} className="ct-checkbox-label">
          <input
            id={inputId}
            name={field.name}
            type="checkbox"
            checked={checked}
            required={field.required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="ct-checkbox-input"
            onChange={(e) => onChangeCheckbox?.(field.name, e.target.checked)}
          />
          <span>
            {field.label}
            {field.required && <span className="ct-required-dot"> *</span>}
          </span>
        </label>
        {error && (
          <p id={errorId} className="ct-field-error" role="alert">
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <div
      className={[
        'ct-field-wrap',
        field.desktopWidth === 'full' ? 'is-desktop-full' : 'is-desktop-half',
        field.mobileWidth === 'full' ? 'is-mobile-full' : 'is-mobile-half',
        hasValue ? 'has-value' : '',
        error ? 'has-error' : '',
        enableFocusAnimation ? 'has-focus-anim' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <label htmlFor={inputId} className="ct-field-label">
        <span>{field.label}</span>
        {field.required && (
          <span className="ct-required-dot" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="ct-input-shell">
        {field.type === 'select' && field.options ? (
          <select
            id={inputId}
            name={field.name}
            value={value}
            required={field.required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="ct-input ct-select"
            onChange={(e) => onChangeValue(field.name, e.target.value)}
            onBlur={() => onBlurField?.(field.name)}
          >
            <option value="">{field.placeholder || 'Select an option'}</option>
            {field.options
              .filter((opt) => opt.enabled)
              .map((opt) => (
                <option key={opt.id} value={opt.value}>
                  {opt.label}
                </option>
              ))}
          </select>
        ) : field.type === 'textarea' ? (
          <textarea
            id={inputId}
            name={field.name}
            value={value}
            required={field.required}
            maxLength={field.maxLength ?? undefined}
            placeholder={field.placeholder}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="ct-input ct-inline-textarea"
            rows={3}
            onChange={(e) => onChangeValue(field.name, e.target.value)}
            onBlur={() => onBlurField?.(field.name)}
          />
        ) : (
          <input
            id={inputId}
            name={field.name}
            type={field.type === 'tel' ? 'tel' : field.type === 'email' ? 'email' : field.type === 'url' ? 'url' : 'text'}
            value={value}
            required={field.required}
            maxLength={field.maxLength ?? undefined}
            autoComplete={field.autoComplete || undefined}
            placeholder={field.placeholder}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="ct-input"
            onChange={(e) => onChangeValue(field.name, e.target.value)}
            onBlur={() => onBlurField?.(field.name)}
          />
        )}
        <span className="ct-input-focus-bar" aria-hidden="true" />
      </div>

      {field.helpText && !error && (
        <p className="ct-field-help">{field.helpText}</p>
      )}

      {error && (
        <p id={errorId} className="ct-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
