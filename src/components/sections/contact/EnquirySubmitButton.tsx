import { ArrowUpRight, Loader2 } from 'lucide-react'

interface EnquirySubmitButtonProps {
  label: string
  loadingLabel: string
  isSubmitting: boolean
  disabled?: boolean
}

export function EnquirySubmitButton({
  label,
  loadingLabel,
  isSubmitting,
  disabled = false,
}: EnquirySubmitButtonProps) {
  return (
    <div className="ct-submit-magnetic" data-ct-magnetic>
      <button
        type="submit"
        className="ct-submit-button"
        disabled={isSubmitting || disabled}
        aria-busy={isSubmitting}
      >
        <span className="ct-submit-label-wrap">
          <span className="ct-submit-label">
            {isSubmitting ? loadingLabel : label}
          </span>
        </span>
        <span className="ct-submit-arrow" aria-hidden="true">
          {isSubmitting ? (
            <Loader2 size={18} className="ct-spinner" />
          ) : (
            <ArrowUpRight size={19} strokeWidth={2.3} />
          )}
        </span>
      </button>
    </div>
  )
}
