import { zodResolver } from '@hookform/resolvers/zod'
import { Copy, Eye, EyeOff, Image as ImageIcon, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useCms } from '../../hooks/useCms'
import { serviceFormSchema } from '../../schemas/cmsSchemas'
import type { ServiceCardConfig, ServicesSectionConfig } from '../../types/cms'
import { MediaPickerModal } from '../components/MediaPickerModal'
import { SortableList } from '../components/SortableList'

interface ServiceValues {
  number: string
  title: string
  description: string
  detailedDescription: string
  artworkUrl: string
  artworkAlt: string
  ctaLabel: string
  ctaHref?: string
  defaultSurface: 'dark' | 'lavender' | 'custom'
  visible: boolean
}

export function ServicesManagerPage() {
  const { workspace, updateSection } = useCms()
  const section = workspace.sections.find((s) => s.type === 'services')
  const config = section?.config as ServicesSectionConfig | undefined
  const services = config?.content.services ?? []

  const [editingId, setEditingId] = useState<string | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ServiceValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      number: `0${services.length + 1}`,
      title: '',
      description: '',
      detailedDescription: '',
      artworkUrl: services[0]?.artwork.url ?? '',
      artworkAlt: '3D sculpted metallic service artwork',
      ctaLabel: 'Details',
      ctaHref: '',
      defaultSurface: 'dark',
      visible: true,
    },
  })

  if (!section || !config) return null

  const patchServices = (nextServices: ServiceCardConfig[]) => {
    updateSection(section.id, (prev) => {
      if (prev.type !== 'services') return prev
      return {
        ...prev,
        config: {
          ...prev.config,
          content: {
            ...prev.config.content,
            services: nextServices.map((s, idx) => ({ ...s, displayOrder: idx })),
          },
        },
      }
    })
  }

  const startEdit = (item: ServiceCardConfig) => {
    setEditingId(item.id)
    reset({
      number: item.number,
      title: item.title,
      description: item.description,
      detailedDescription: item.detailedDescription,
      artworkUrl: item.artwork.url,
      artworkAlt: item.artworkAlt,
      ctaLabel: item.ctaLabel,
      ctaHref: item.ctaHref ?? '',
      defaultSurface: item.defaultSurface,
      visible: item.visible,
    })
  }

  const onSave = (values: ServiceValues) => {
    if (editingId) {
      patchServices(
        services.map((s) =>
          s.id === editingId
            ? {
                ...s,
                number: values.number,
                title: values.title,
                description: values.description,
                detailedDescription: values.detailedDescription,
                artwork: { ...s.artwork, url: values.artworkUrl, alt: values.artworkAlt },
                artworkAlt: values.artworkAlt,
                ctaLabel: values.ctaLabel,
                ctaHref: values.ctaHref || null,
                defaultSurface: values.defaultSurface,
                visible: values.visible,
              }
            : s,
        ),
      )
      setEditingId(null)
    } else {
      const slug = values.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const item: ServiceCardConfig = {
        id: `svc-${Date.now()}`,
        number: values.number,
        slug: `${slug}-${Date.now().toString().slice(-3)}`,
        title: values.title,
        description: values.description,
        detailedDescription: values.detailedDescription || values.description,
        capabilities: [],
        artwork: { mediaId: null, url: values.artworkUrl, alt: values.artworkAlt },
        mobileArtwork: null,
        artworkAlt: values.artworkAlt,
        defaultSurface: values.defaultSurface,
        defaultBgColor:
          values.defaultSurface === 'lavender'
            ? { kind: 'token', token: 'lavender' }
            : { kind: 'token', token: 'panel' },
        defaultTextColor:
          values.defaultSurface === 'lavender'
            ? { kind: 'token', token: 'ink' }
            : { kind: 'token', token: 'white' },
        defaultMutedColor: { kind: 'token', token: 'muted' },
        hoverBgColor: { kind: 'token', token: 'lime' },
        hoverTextColor: { kind: 'token', token: 'ink' },
        ctaLabel: values.ctaLabel,
        ctaHref: values.ctaHref || null,
        displayOrder: services.length,
        visible: values.visible,
      }
      patchServices([...services, item])
    }
    reset()
  }

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>Services Management</h1>
          <p>Manage service cards, 3D artwork, descriptions, surface styles, and display order.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Services ({services.length})</h2>
          <SortableList
            items={services}
            selectedId={editingId}
            onReorder={(ids) => {
              const map = new Map(services.map((s) => [s.id, s]))
              patchServices(ids.map((id) => map.get(id)!).filter(Boolean))
            }}
            renderItem={(svc) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                <img
                  src={svc.artwork.url}
                  alt=""
                  style={{ width: '40px', height: '40px', objectFit: 'contain' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ fontSize: '0.86rem' }}>
                    {svc.number} — {svc.title}
                  </strong>
                  <div style={{ fontSize: '0.74rem', color: '#b5b5c2' }}>
                    {svc.defaultSurface} surface
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button type="button" className="adm-btn is-sm" onClick={() => startEdit(svc)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="adm-btn is-sm is-icon"
                    aria-label="Toggle visibility"
                    onClick={() =>
                      patchServices(
                        services.map((s) =>
                          s.id === svc.id ? { ...s, visible: !s.visible } : s,
                        ),
                      )
                    }
                  >
                    {svc.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  <button
                    type="button"
                    className="adm-btn is-sm is-icon"
                    aria-label="Duplicate"
                    onClick={() =>
                      patchServices([
                        ...services,
                        { ...svc, id: `svc-${Date.now()}`, title: `${svc.title} (Copy)` },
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
                      if (window.confirm(`Delete service "${svc.title}"?`)) {
                        patchServices(services.filter((s) => s.id !== svc.id))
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
            {editingId ? 'Edit Service' : 'Add Service'}
          </h2>
          <form onSubmit={(e) => void handleSubmit(onSave)(e)} className="adm-form-grid">
            <div className="adm-field">
              <label>Number</label>
              <input type="text" className="adm-input" {...register('number')} />
            </div>
            <div className="adm-field">
              <label>Service Title</label>
              <input type="text" className="adm-input" {...register('title')} />
              {errors.title && <p className="adm-error">{errors.title.message}</p>}
            </div>

            <div className="adm-field">
              <label>Card Surface</label>
              <select className="adm-select" {...register('defaultSurface')}>
                <option value="dark">Dark (#101018)</option>
                <option value="lavender">Soft Lavender (#F0E3F5)</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div className="adm-field">
              <label>CTA Label</label>
              <input type="text" className="adm-input" {...register('ctaLabel')} />
            </div>

            <div className="adm-field is-full">
              <label>3D Artwork URL</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input type="text" className="adm-input" {...register('artworkUrl')} />
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => setPickerOpen(true)}
                >
                  <ImageIcon size={14} /> Browse
                </button>
              </div>
            </div>

            <div className="adm-field is-full">
              <label>Summary</label>
              <textarea className="adm-textarea" {...register('description')} />
              {errors.description && <p className="adm-error">{errors.description.message}</p>}
            </div>

            <div className="adm-field is-full">
              <label>Detailed Modal Content</label>
              <textarea className="adm-textarea" {...register('detailedDescription')} />
            </div>

            <div className="adm-field is-full">
              <label className="adm-check">
                <input type="checkbox" {...register('visible')} /> Visible / Published
              </label>
            </div>

            <div className="adm-field is-full" style={{ flexDirection: 'row', gap: '8px' }}>
              <button type="submit" className="adm-btn is-primary">
                <Plus size={14} /> {editingId ? 'Save Service' : 'Add Service'}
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
        allowedKinds={['image']}
        onClose={() => setPickerOpen(false)}
        onSelect={(media) => {
          setValue('artworkUrl', media.url, { shouldValidate: true })
          setValue('artworkAlt', media.alt || 'Service 3D artwork')
        }}
      />
    </div>
  )
}
