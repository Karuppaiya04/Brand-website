import { useCallback, useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import type { ResolvedTestimonialVideo } from '../../../config/sections/testimonials.config'

interface VideoTestimonialModalProps {
  media: ResolvedTestimonialVideo
  clientName: string
  designation: string
  companyName: string
  captionsUrl?: string | null
  onClose: () => void
}

export function VideoTestimonialModal({
  media,
  clientName,
  designation,
  companyName,
  captionsUrl,
  onClose,
}: VideoTestimonialModalProps) {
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
        .animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 200,
          easing: 'ease-out',
        })
        .finished.catch(() => {})
    }

    if (dialog.open) dialog.close()
    closingRef.current = false
    onClose()
  }, [onClose])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    dialog.showModal()
    closeBtnRef.current?.focus({ preventScroll: true })
    void videoRef.current?.play().catch(() => {})

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        void handleClose()
        return
      }
      if (event.key !== 'Tab') return
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], video, iframe, [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    const videoEl = videoRef.current
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      videoEl?.pause()
      if (dialog.open) dialog.close()
    }
  }, [handleClose])

  return (
    <dialog
      ref={dialogRef}
      className="tm-video-modal"
      aria-labelledby="tm-video-modal-title"
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault()
        void handleClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) void handleClose()
      }}
    >
      <div className="tm-video-modal-card">
        <div className="tm-video-modal-header">
          <div>
            <h3 id="tm-video-modal-title" className="tm-video-modal-title">
              {clientName}
            </h3>
            {(designation || companyName) && (
              <p className="tm-video-modal-sub">
                {[designation, companyName].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="tm-video-modal-close"
            aria-label="Close video testimonial"
            onClick={() => void handleClose()}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="tm-video-modal-player">
          {media.kind === 'video' ? (
            <video
              ref={videoRef}
              src={media.src}
              controls
              playsInline
              aria-label={`Video testimonial from ${clientName}`}
            >
              {captionsUrl && (
                <track kind="captions" src={captionsUrl} label="Captions" default />
              )}
            </video>
          ) : (
            <iframe
              src={media.src}
              title={`Video testimonial from ${clientName}`}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
      </div>
    </dialog>
  )
}
