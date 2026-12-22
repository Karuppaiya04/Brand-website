import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Play, X } from 'lucide-react'
import type { PortfolioCategoryItem, PortfolioItemConfig } from '../../types/cms'
import { Button, ButtonLink } from './Button'
import './ProjectModal.css'

interface ProjectDetailModalProps {
  project: PortfolioItemConfig
  categoryLabel: string
  onClose: () => void
}

export function ProjectDetailModal({ project, categoryLabel, onClose }: ProjectDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const images = project.gallery.length > 0 ? project.gallery : [project.coverImage]
  const [activeImageIdx, setActiveImageIdx] = useState(0)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    closeBtnRef.current?.focus({ preventScroll: true })
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  const currentMedia = images[activeImageIdx] ?? project.coverImage

  return (
    <dialog
      ref={dialogRef}
      className="sw-dialog"
      aria-labelledby="sw-project-modal-title"
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="sw-dialog-card">
        <div className="sw-dialog-head">
          <div>
            <div className="sw-dialog-meta">
              <span className="sw-dialog-badge">{categoryLabel}</span>
              {project.isPlaceholder && (
                <span className="sw-dialog-sample">Sample Studio Showcase</span>
              )}
            </div>
            <h3 id="sw-project-modal-title">{project.title}</h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="sw-dialog-close"
            aria-label="Close project details"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="sw-dialog-stage">
          <img
            src={currentMedia.url}
            alt={currentMedia.alt || project.title}
            width={currentMedia.width}
            height={currentMedia.height}
          />
        </div>

        {images.length > 1 && (
          <div className="sw-dialog-thumbs" role="group" aria-label="Project gallery">
            {images.map((item, idx) => (
              <button
                key={`${item.url}-${idx}`}
                type="button"
                className="sw-dialog-thumb"
                aria-current={idx === activeImageIdx ? 'true' : undefined}
                aria-label={`View gallery image ${idx + 1}`}
                onClick={() => setActiveImageIdx(idx)}
              >
                <img src={item.url} alt="" />
              </button>
            ))}
          </div>
        )}

        <div className="sw-dialog-body">
          <div>
            <p className="sw-dialog-desc">{project.description}</p>
            {project.projectLink && (
              <div className="mt-4">
                <ButtonLink
                  href={project.projectLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Project <ArrowUpRight size={18} aria-hidden="true" />
                </ButtonLink>
              </div>
            )}
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--color-muted)] mb-2">
              {project.clientName}
            </p>
            <div className="sw-dialog-tags">
              {project.deliverables.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </dialog>
  )
}

interface AllWorkModalProps {
  projects: PortfolioItemConfig[]
  categories: PortfolioCategoryItem[]
  initialCategory: string
  onSelectProject: (project: PortfolioItemConfig) => void
  onClose: () => void
}

export function AllWorkModal({
  projects,
  categories,
  initialCategory,
  onSelectProject,
  onClose,
}: AllWorkModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const [filter, setFilter] = useState(initialCategory)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    closeBtnRef.current?.focus({ preventScroll: true })
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  const visibleProjects =
    filter === 'all' ? projects : projects.filter((p) => p.categorySlug === filter)

  const categoryLabel = (slug: string) =>
    categories.find((c) => c.slug === slug)?.label ?? slug

  return (
    <dialog
      ref={dialogRef}
      className="sw-dialog"
      aria-labelledby="sw-all-work-title"
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="sw-dialog-card">
        <div className="sw-dialog-head">
          <div>
            <div className="sw-dialog-meta">
              <span className="sw-dialog-badge">Complete Portfolio</span>
              <span className="sw-dialog-sample">{visibleProjects.length} Projects</span>
            </div>
            <h3 id="sw-all-work-title">All Selected Work</h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="sw-dialog-close"
            aria-label="Close all work gallery"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Archive category filter">
          {categories.map((cat) => {
            const active = filter === cat.slug
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(cat.slug)}
                className={
                  active
                    ? 'px-3.5 py-2 rounded-full text-xs font-extrabold bg-[var(--color-lime)] text-[var(--color-ink)] transition'
                    : 'px-3.5 py-2 rounded-full text-xs font-bold border border-white/20 text-[var(--color-muted)] hover:text-white hover:border-white/40 transition'
                }
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        <div className="sw-archive-grid">
          {visibleProjects.map((project) => {
            const isPortrait =
              project.mediaAspectRatio === '9/16' || project.mediaAspectRatio === '4/5'
            const thumb =
              project.mediaType === 'video' && project.videoThumbnail
                ? project.videoThumbnail
                : project.coverImage

            return (
              <article key={project.id} className="sw-archive-item">
                <div className="sw-archive-thumb" data-portrait={isPortrait ? 'true' : undefined}>
                  <img src={thumb.url} alt={thumb.alt || project.title} loading="lazy" />
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
                  <span className="font-bold uppercase tracking-wider text-[var(--color-violet)]">
                    {categoryLabel(project.categorySlug)}
                  </span>
                  {project.isPlaceholder && <span>Sample</span>}
                </div>
                <h4 className="font-[var(--font-display)] text-lg font-bold leading-snug">
                  {project.title}
                </h4>
                <div className="mt-auto pt-1">
                  <Button
                    variant="outline"
                    className="!py-2 !px-4 !min-h-[40px] text-xs"
                    onClick={() => onSelectProject(project)}
                  >
                    {project.mediaType === 'video' ? (
                      <>
                        <Play size={14} fill="currentColor" aria-hidden="true" /> Play Video
                      </>
                    ) : (
                      <>
                        View Project <ArrowUpRight size={15} aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </dialog>
  )
}
