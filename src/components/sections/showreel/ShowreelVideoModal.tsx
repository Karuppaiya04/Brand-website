import { useCallback, useEffect, useRef, type CSSProperties } from 'react'
import { Maximize2, X } from 'lucide-react'
import type { ResolvedShowreelMedia } from '../../../config/sections/showreel.config'
import './ShowreelVideoModal.css'

interface ShowreelVideoModalProps {
  media: ResolvedShowreelMedia
  title: string
  description?: string
  captionsUrl?: string | null
  captionsLabel?: string
  transitionMs: number
  onClose: () => void
}

export function ShowreelVideoModal({
  media,
  title,
  description,
  captionsUrl,
  captionsLabel = 'English captions',
  transitionMs,
  onClose,
}: ShowreelVideoModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const closingRef = useRef(false)

  const handleClose = useCallback(async () => {
    const dialog = dialogRef.current
    if (!dialog || closingRef.current) return
    closingRef.current = true
    videoRef.current?.pause()

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await dialog
        .animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.97)' }], {
          duration: Math.min(260, transitionMs),
          easing: 'ease-out',
        })
        .finished.catch(() => {})
    }

    if (dialog.open) dialog.close()
    closingRef.current = false
    onClose()
  }, [onClose, transitionMs])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    closeBtnRef.current?.focus({ preventScroll: true })
    void videoRef.current?.play().catch(() => {})

    // Trap keyboard Tab focus inside modal controls and ensure Escape always closes
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        void handleClose()
        return
      }
      if (e.key !== 'Tab') return
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], video, iframe, [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    dialog.addEventListener('keydown', onKeyDown)
    const videoEl = videoRef.current
    return () => {
      dialog.removeEventListener('keydown', onKeyDown)
      videoEl?.pause()
      if (dialog.open) dialog.close()
    }
  }, [handleClose])

  const requestFullscreen = () => {
    const target = videoRef.current ?? dialogRef.current?.querySelector('.sr-modal-player')
    if (target && 'requestFullscreen' in target && typeof target.requestFullscreen === 'function') {
      void target.requestFullscreen().catch(() => {})
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="sr-modal"
      style={{ '--sr-modal-ms': `${transitionMs}ms` } as CSSProperties}
      aria-labelledby="sr-modal-title"
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault()
        void handleClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) void handleClose()
      }}
    >
      <div className="sr-modal-frame">
        <div className="sr-modal-bar">
          <div>
            <h3 id="sr-modal-title" className="sr-modal-title">
              {title}
            </h3>
            {description && <p className="sr-modal-sub">{description}</p>}
          </div>

          <div className="sr-modal-actions">
            {media.kind === 'video' && (
              <button
                type="button"
                className="sr-modal-btn"
                aria-label="Enter fullscreen"
                onClick={requestFullscreen}
              >
                <Maximize2 size={18} aria-hidden="true" />
              </button>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              className="sr-modal-btn"
              aria-label="Close showreel modal"
              onClick={() => void handleClose()}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="sr-modal-player">
          {media.kind === 'video' && media.src && (
            <video
              ref={videoRef}
              src={media.src}
              aria-label={title}
              controls
              playsInline
            >
              {captionsUrl && (
                <track kind="captions" src={captionsUrl} label={captionsLabel} default />
              )}
            </video>
          )}

          {media.kind === 'iframe' && media.src && (
            <iframe
              src={media.src}
              title={title}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
      </div>
    </dialog>
  )
}
