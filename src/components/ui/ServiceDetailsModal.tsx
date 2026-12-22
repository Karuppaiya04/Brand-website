import { useEffect, useRef } from 'react'
import { ArrowUpRight, Check, X } from 'lucide-react'
import type { ServiceCardConfig } from '../../types/cms'
import { Button, ButtonLink } from './Button'
import './ServiceDetailsModal.css'

interface ServiceDetailsModalProps {
  service: ServiceCardConfig
  isMobileViewport: boolean
  onClose: () => void
}

export function ServiceDetailsModal({
  service,
  isMobileViewport,
  onClose,
}: ServiceDetailsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    closeBtnRef.current?.focus({ preventScroll: true })
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  const activeArtwork =
    isMobileViewport && service.mobileArtwork ? service.mobileArtwork : service.artwork
  const visibleCapabilities = service.capabilities
    .filter((c) => c.enabled)
    .sort((a, b) => a.order - b.order)

  const handleStartBrief = () => {
    onClose()
    requestAnimationFrame(() => {
      window.dispatchEvent(
        new CustomEvent('ics:preselect-service', { detail: { slug: service.slug } }),
      )
      const contact = document.getElementById('contact')
      const select = contact?.querySelector<HTMLSelectElement>('[data-ct-service-select]')
      const option = contact?.querySelector<HTMLButtonElement>(
        '[data-ct-service-slug="' + CSS.escape(service.slug) + '"]',
      )
      if (option?.getAttribute('aria-pressed') === 'false') option.click()
      contact?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      })
      ;(select ?? option)?.focus({ preventScroll: true })
    })
  }

  return (
    <dialog
      ref={dialogRef}
      className="svc-modal"
      aria-labelledby="svc-modal-title"
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="svc-modal-card">
        <div className="svc-modal-head">
          <div>
            <p className="svc-modal-num">
              <span>Service {service.number}</span>
              {service.isPlaceholder && (
                <span className="text-[var(--color-muted)]">· Studio 3D Preview</span>
              )}
            </p>
            <h3 id="svc-modal-title">{service.title}</h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="svc-modal-close"
            aria-label="Close service details"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="svc-modal-grid">
          <div>
            <p className="svc-modal-desc">
              {service.detailedDescription || service.description}
            </p>

            {visibleCapabilities.length > 0 && (
              <>
                <p className="svc-modal-caps-title">Core Capabilities</p>
                <ul className="svc-modal-caps">
                  {visibleCapabilities.map((cap) => (
                    <li key={cap.id}>
                      <Check size={15} aria-hidden="true" />
                      <span>{cap.text}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="mt-6">
              {service.ctaHref ? (
                <ButtonLink href={service.ctaHref}>
                  Start a {service.title} project <ArrowUpRight size={18} aria-hidden="true" />
                </ButtonLink>
              ) : (
                <Button onClick={handleStartBrief}>
                  Start a brief <ArrowUpRight size={18} aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>

          <div className="svc-modal-art">
            <img
              src={activeArtwork.url}
              alt={service.artworkAlt}
              width={activeArtwork.width}
              height={activeArtwork.height}
            />
          </div>
        </div>
      </div>
    </dialog>
  )
}
