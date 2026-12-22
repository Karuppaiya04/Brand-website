import { AlertCircle, CheckCircle2, Copy, Download } from 'lucide-react'
import { useState } from 'react'

export type ContactFormOutcome =
  | { kind: 'idle' }
  | { kind: 'confirmed'; enquiryId: string }
  | { kind: 'dev_simulated'; enquiryId: string }
  | { kind: 'no_backend'; notice: string }
  | { kind: 'error'; message: string }

interface EnquirySubmissionStatusProps {
  outcome: ContactFormOutcome
  successHeadline: string
  successMessage: string
  enableBriefDownloadFallback: boolean
  hasBriefData: boolean
  onDownloadBrief: () => void
  onCopyBrief: () => Promise<boolean>
  onResetOutcome: () => void
}

export function EnquirySubmissionStatus({
  outcome,
  successHeadline,
  successMessage,
  enableBriefDownloadFallback,
  hasBriefData,
  onDownloadBrief,
  onCopyBrief,
  onResetOutcome,
}: EnquirySubmissionStatusProps) {
  const [copied, setCopied] = useState(false)

  if (outcome.kind === 'idle') return null

  const handleCopy = async () => {
    const ok = await onCopyBrief()
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div
      className={`ct-status-banner is-${outcome.kind}`}
      role="status"
      aria-live="polite"
      data-ct-status={outcome.kind}
    >
      <div className="ct-status-header">
        <span className="ct-status-icon" aria-hidden="true">
          {outcome.kind === 'error' || outcome.kind === 'no_backend' ? (
            <AlertCircle size={19} />
          ) : (
            <CheckCircle2 size={19} />
          )}
        </span>

        <div className="ct-status-text">
          {outcome.kind === 'confirmed' && (
            <>
              <strong>{successHeadline}</strong>
              <p>{successMessage}</p>
              <span className="ct-status-ref">Reference: {outcome.enquiryId}</span>
            </>
          )}

          {outcome.kind === 'dev_simulated' && (
            <>
              <strong>Development Preview — Validated Enquiry Simulated</strong>
              <p>
                No live backend endpoint is configured yet, so nothing was sent over the
                network. Reference preview ID: {outcome.enquiryId}
              </p>
            </>
          )}

          {outcome.kind === 'no_backend' && (
            <>
              <strong>Your brief is ready</strong>
              <p>{outcome.notice}</p>
            </>
          )}

          {outcome.kind === 'error' && (
            <>
              <strong>Could not submit enquiry</strong>
              <p>{outcome.message}</p>
            </>
          )}
        </div>
      </div>

      <div className="ct-status-actions">
        {(outcome.kind === 'no_backend' || outcome.kind === 'error') &&
          enableBriefDownloadFallback &&
          hasBriefData && (
            <>
              <button
                type="button"
                className="ct-status-action-btn"
                onClick={onDownloadBrief}
              >
                <Download size={14} aria-hidden="true" />
                <span>Download Brief (.txt)</span>
              </button>
              <button
                type="button"
                className="ct-status-action-btn"
                onClick={() => void handleCopy()}
              >
                <Copy size={14} aria-hidden="true" />
                <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
              </button>
            </>
          )}

        {outcome.kind !== 'error' && (
          <button
            type="button"
            className="ct-status-action-btn is-subtle"
            onClick={onResetOutcome}
          >
            {outcome.kind === 'no_backend' ? 'Edit brief' : 'New enquiry'}
          </button>
        )}
      </div>
    </div>
  )
}
