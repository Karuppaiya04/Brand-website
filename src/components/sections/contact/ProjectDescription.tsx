interface ProjectDescriptionProps {
  heading: string
  label: string
  placeholder: string
  value: string
  required: boolean
  maxLength: number
  showCharCounter: boolean
  error?: string
  enableFocusAnimation: boolean
  onChange: (value: string) => void
  onBlur?: () => void
}

export function ProjectDescription({
  heading,
  label,
  placeholder,
  value,
  required,
  maxLength,
  showCharCounter,
  error,
  enableFocusAnimation,
  onChange,
  onBlur,
}: ProjectDescriptionProps) {
  const textareaId = 'ct-input-project-description'
  const errorId = 'ct-error-project-description'

  return (
    <div
      className={[
        'ct-form-group',
        error ? 'has-error' : '',
        enableFocusAnimation ? 'has-focus-anim' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-ct-form-group
    >
      <div className="ct-desc-heading-row">
        <label htmlFor={textareaId} className="ct-group-heading">
          {heading}
          {required && (
            <span className="ct-required-dot" aria-hidden="true">
              *
            </span>
          )}
        </label>

        {showCharCounter && (
          <span className="ct-char-counter" aria-hidden="true">
            {value.length} / {maxLength}
          </span>
        )}
      </div>

      <span className="sr-only">{label}</span>

      <div className="ct-input-shell is-textarea">
        <textarea
          id={textareaId}
          name="projectDescription"
          value={value}
          required={required}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="ct-textarea"
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
        />
        <span className="ct-input-focus-bar" aria-hidden="true" />
      </div>

      {error && (
        <p id={errorId} className="ct-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
