import { zodResolver } from '@hookform/resolvers/zod'
import { Copy, Eye, EyeOff, Image as ImageIcon, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useCms } from '../../hooks/useCms'
import { portfolioFormSchema } from '../../schemas/cmsSchemas'
import type { PortfolioItemConfig, SelectedWorkSectionConfig } from '../../types/cms'
import { MediaPickerModal } from '../components/MediaPickerModal'
import { SortableList } from '../components/SortableList'

interface PortfolioValues {
  title: string
  clientName: string
  category:
    | 'branding'
    | 'content-production'
    | 'video-editing'
    | 'graphic-designing'
    | 'social-media-management'
  description: string
  coverUrl: string
  coverAlt: string
  mediaType: 'image' | 'video'
  videoUrl?: string
  externalUrl?: string
  featured: boolean
  visible: boolean
  isPlaceholder: boolean
}

export function PortfolioManagerPage() {
  const { workspace, updateSection } = useCms()
  const section = workspace.sections.find((s) => s.type === 'portfolio')
  const config = section?.config as SelectedWorkSectionConfig | undefined
  const projects = config?.content.projects ?? []

  const [editingId, setEditingId] = useState<string | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<PortfolioValues>({
    resolver: zodResolver(portfolioFormSchema),
    defaultValues: {
      title: '',
      clientName: '',
      category: 'branding',
      description: '',
      coverUrl: projects[0]?.coverImage.url ?? '',
      coverAlt: 'Creative project cover image',
      mediaType: 'image',
      videoUrl: '',
      externalUrl: '',
      featured: true,
      visible: true,
      isPlaceholder: false,
    },
  })

  if (!section || !config) return null

  const patchProjects = (nextProjects: PortfolioItemConfig[]) => {
    updateSection(section.id, (prev) => {
      if (prev.type !== 'portfolio') return prev
      return {
        ...prev,
        config: {
          ...prev.config,
          content: {
            ...prev.config.content,
            projects: nextProjects.map((p, idx) => ({ ...p, displayOrder: idx })),
          },
        },
      }
    })
  }

  const startEdit = (item: PortfolioItemConfig) => {
    setEditingId(item.id)
    reset({
      title: item.title,
      clientName: item.clientName,
      category: (item.categorySlug as PortfolioValues['category']) || 'branding',
      description: item.description,
      coverUrl: item.coverImage.url,
      coverAlt: item.coverImage.alt,
      mediaType: item.mediaType,
      videoUrl: item.video?.url ?? '',
      externalUrl: item.projectLink ?? '',
      featured: item.featured,
      visible: item.visible,
      isPlaceholder: Boolean(item.isPlaceholder),
    })
  }

  const onSave = (values: PortfolioValues) => {
    if (editingId) {
      patchProjects(
        projects.map((p) =>
          p.id === editingId
            ? {
                ...p,
                title: values.title,
                clientName: values.clientName,
                categorySlug: values.category,
                description: values.description,
                coverImage: { ...p.coverImage, url: values.coverUrl, alt: values.coverAlt },
                mediaType: values.mediaType,
                video: values.videoUrl
                  ? { mediaId: null, url: values.videoUrl, alt: values.title }
                  : null,
                projectLink: values.externalUrl || null,
                featured: values.featured,
                visible: values.visible,
                isPlaceholder: values.isPlaceholder,
              }
            : p,
        ),
      )
      setEditingId(null)
    } else {
      const slug = values.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const item: PortfolioItemConfig = {
        id: `work-${Date.now()}`,
        title: values.title,
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        categorySlug: values.category,
        clientName: values.clientName || 'ICS Studio Client',
        description: values.description,
        deliverables: [],
        coverImage: { mediaId: null, url: values.coverUrl, alt: values.coverAlt },
        mobileCoverImage: null,
        gallery: [{ mediaId: null, url: values.coverUrl, alt: values.coverAlt }],
        mediaType: values.mediaType,
        video: values.videoUrl ? { mediaId: null, url: values.videoUrl, alt: values.title } : null,
        videoThumbnail: null,
        mediaAspectRatio: values.mediaType === 'video' ? '9/16' : '16/10',
        projectLink: values.externalUrl || null,
        featured: values.featured,
        displayOrder: projects.length,
        visible: values.visible,
        isPlaceholder: values.isPlaceholder,
      }
      patchProjects([...projects, item])
    }
    reset()
  }

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>Portfolio Management</h1>
          <p>Add, edit, duplicate, reorder, and publish projects across your 5 services.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Projects ({projects.length})</h2>
          <SortableList
            items={projects}
            selectedId={editingId}
            onReorder={(ids) => {
              const map = new Map(projects.map((p) => [p.id, p]))
              patchProjects(ids.map((id) => map.get(id)!).filter(Boolean))
            }}
            renderItem={(proj) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                <img
                  src={proj.coverImage.url}
                  alt=""
                  style={{ width: '48px', height: '36px', borderRadius: '6px', objectFit: 'cover' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ fontSize: '0.86rem', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {proj.title}
                  </strong>
                  <span style={{ fontSize: '0.74rem', color: '#8f78fa' }}>
                    {proj.categorySlug} · {proj.clientName}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button type="button" className="adm-btn is-sm" onClick={() => startEdit(proj)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="adm-btn is-sm is-icon"
                    aria-label="Toggle published"
                    onClick={() =>
                      patchProjects(
                        projects.map((p) =>
                          p.id === proj.id ? { ...p, visible: !p.visible } : p,
                        ),
                      )
                    }
                  >
                    {proj.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  <button
                    type="button"
                    className="adm-btn is-sm is-icon"
                    aria-label="Duplicate"
                    onClick={() =>
                      patchProjects([
                        ...projects,
                        { ...proj, id: `work-${Date.now()}`, title: `${proj.title} (Copy)` },
                      ])
                    }
                  >
                    <Copy size={13} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn is-sm is-icon is-danger"
                    aria-label="Delete"
                    onClick={() => {
                      if (window.confirm(`Delete project "${proj.title}"?`)) {
                        patchProjects(projects.filter((p) => p.id !== proj.id))
                      }
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            )}
          />
        </section>

        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>
            {editingId ? 'Edit Project' : 'Add Project'}
          </h2>
          <form onSubmit={(e) => void handleSubmit(onSave)(e)} className="adm-form-grid">
            <div className="adm-field">
              <label>Project Title</label>
              <input type="text" className="adm-input" {...register('title')} />
              {errors.title && <p className="adm-error">{errors.title.message}</p>}
            </div>

            <div className="adm-field">
              <label>Client Name</label>
              <input type="text" className="adm-input" {...register('clientName')} />
            </div>

            <div className="adm-field">
              <label>Category</label>
              <select className="adm-select" {...register('category')}>
                <option value="branding">Branding</option>
                <option value="content-production">Content Production</option>
                <option value="video-editing">Video Editing</option>
                <option value="graphic-designing">Graphic Designing</option>
                <option value="social-media-management">Social Media Management</option>
              </select>
            </div>

            <div className="adm-field">
              <label>Media Type</label>
              <select className="adm-select" {...register('mediaType')}>
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
            </div>

            <div className="adm-field is-full">
              <label>Cover Image URL</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input type="text" className="adm-input" {...register('coverUrl')} />
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => setPickerOpen(true)}
                >
                  <ImageIcon size={14} /> Browse
                </button>
              </div>
              {errors.coverUrl && <p className="adm-error">{errors.coverUrl.message}</p>}
            </div>

            <div className="adm-field">
              <label>Alt Text</label>
              <input type="text" className="adm-input" {...register('coverAlt')} />
              {errors.coverAlt && <p className="adm-error">{errors.coverAlt.message}</p>}
            </div>

            <div className="adm-field">
              <label>Video URL (if video)</label>
              <input type="text" className="adm-input" {...register('videoUrl')} />
            </div>

            <div className="adm-field is-full">
              <label>Description</label>
              <textarea className="adm-textarea" {...register('description')} />
              {errors.description && <p className="adm-error">{errors.description.message}</p>}
            </div>

            <div className="adm-field is-full" style={{ flexDirection: 'row', gap: '16px', flexWrap: 'wrap' }}>
              <label className="adm-check">
                <input type="checkbox" {...register('featured')} /> Featured
              </label>
              <label className="adm-check">
                <input type="checkbox" {...register('visible')} /> Published
              </label>
              <label className="adm-check">
                <input type="checkbox" {...register('isPlaceholder')} /> Sample / Placeholder
              </label>
            </div>

            <div className="adm-field is-full" style={{ flexDirection: 'row', gap: '8px' }}>
              <button type="submit" className="adm-btn is-primary">
                <Plus size={14} /> {editingId ? 'Save Project' : 'Add Project'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => {
                    setEditingId(null)
                    reset()
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        allowedKinds={['image', 'video']}
        onClose={() => setPickerOpen(false)}
        onSelect={(media) => {
          setValue('coverUrl', media.url, { shouldValidate: true })
          setValue('coverAlt', media.alt || 'Portfolio image', { shouldValidate: true })
        }}
      />
    </div>
  )
}
