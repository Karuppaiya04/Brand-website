import { zodResolver } from '@hookform/resolvers/zod'
import { Copy, Eye, EyeOff, Image as ImageIcon, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useCms } from '../../hooks/useCms'
import {
  brandFormSchema,
  faqFormSchema,
  testimonialFormSchema,
} from '../../schemas/cmsSchemas'
import type {
  FaqItemConfig,
  FaqSectionConfig,
  TestimonialItemConfig,
  TestimonialsSectionConfig,
  TrustedBrandLogoItem,
  TrustedBrandsSectionConfig,
} from '../../types/cms'
import { MediaPickerModal } from '../components/MediaPickerModal'
import { SortableList } from '../components/SortableList'

/* ------------------------- Client Logos Manager ------------------------- */

interface BrandValues {
  brandName: string
  logoUrl: string
  altText: string
  websiteUrl?: string
  visible: boolean
  isPlaceholder: boolean
}

export function BrandsManagerPage() {
  const { workspace, updateSection } = useCms()
  const section = workspace.sections.find((s) => s.type === 'trusted_brands')
  const config = section?.config as TrustedBrandsSectionConfig | undefined
  const logos = config?.content.logos ?? []
  const [editingId, setEditingId] = useState<string | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<BrandValues>({
    resolver: zodResolver(brandFormSchema),
    defaultValues: {
      brandName: '',
      logoUrl: logos[0]?.image.url ?? '',
      altText: '',
      websiteUrl: '',
      visible: true,
      isPlaceholder: false,
    },
  })

  if (!section || !config) return null

  const patchLogos = (next: TrustedBrandLogoItem[]) => {
    updateSection(section.id, (prev) => {
      if (prev.type !== 'trusted_brands') return prev
      return {
        ...prev,
        config: {
          ...prev.config,
          content: {
            ...prev.config.content,
            logos: next.map((b, idx) => ({ ...b, displayOrder: idx })),
          },
        },
      }
    })
  }

  const onSave = (values: BrandValues) => {
    if (editingId) {
      patchLogos(
        logos.map((b) =>
          b.id === editingId
            ? {
                ...b,
                brandName: values.brandName,
                image: { ...b.image, url: values.logoUrl, alt: values.altText },
                altText: values.altText,
                websiteUrl: values.websiteUrl || null,
                visible: values.visible,
                isPlaceholder: values.isPlaceholder,
              }
            : b,
        ),
      )
      setEditingId(null)
    } else {
      patchLogos([
        ...logos,
        {
          id: `brand-${Date.now()}`,
          brandName: values.brandName,
          image: { mediaId: null, url: values.logoUrl, alt: values.altText },
          altText: values.altText,
          websiteUrl: values.websiteUrl || null,
          displayOrder: logos.length,
          visible: values.visible,
          isPlaceholder: values.isPlaceholder,
        },
      ])
    }
    reset()
  }

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>Trusted Brands & Client Logos</h1>
          <p>Upload monochrome client logos, set website links, reorder, or toggle visibility.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Logos ({logos.length})</h2>
          <SortableList
            items={logos}
            selectedId={editingId}
            onReorder={(ids) => {
              const map = new Map(logos.map((b) => [b.id, b]))
              patchLogos(ids.map((id) => map.get(id)!).filter(Boolean))
            }}
            renderItem={(brand) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                <img
                  src={brand.image.url}
                  alt=""
                  style={{ width: '56px', height: '24px', objectFit: 'contain' }}
                />
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: '0.86rem' }}>{brand.brandName}</strong>
                </div>
                <button
                  type="button"
                  className="adm-btn is-sm"
                  onClick={() => {
                    setEditingId(brand.id)
                    reset({
                      brandName: brand.brandName,
                      logoUrl: brand.image.url,
                      altText: brand.altText,
                      websiteUrl: brand.websiteUrl ?? '',
                      visible: brand.visible,
                      isPlaceholder: Boolean(brand.isPlaceholder),
                    })
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="adm-btn is-sm is-icon"
                  aria-label="Toggle visibility"
                  onClick={() =>
                    patchLogos(
                      logos.map((b) =>
                        b.id === brand.id ? { ...b, visible: !b.visible } : b,
                      ),
                    )
                  }
                >
                  {brand.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                </button>
                <button
                  type="button"
                  className="adm-btn is-sm is-icon is-danger"
                  aria-label="Delete brand"
                  onClick={() => {
                    if (window.confirm(`Delete logo "${brand.brandName}"?`)) {
                      patchLogos(logos.filter((b) => b.id !== brand.id))
                    }
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          />
        </section>

        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>
            {editingId ? 'Edit Brand Logo' : 'Add Brand Logo'}
          </h2>
          <form onSubmit={(e) => void handleSubmit(onSave)(e)} className="adm-form-grid">
            <div className="adm-field">
              <label>Brand Name</label>
              <input type="text" className="adm-input" {...register('brandName')} />
              {errors.brandName && <p className="adm-error">{errors.brandName.message}</p>}
            </div>
            <div className="adm-field">
              <label>Website URL (optional)</label>
              <input type="text" className="adm-input" {...register('websiteUrl')} />
              {errors.websiteUrl && <p className="adm-error">{errors.websiteUrl.message}</p>}
            </div>
            <div className="adm-field is-full">
              <label>Logo File / URL</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input type="text" className="adm-input" {...register('logoUrl')} />
                <button type="button" className="adm-btn" onClick={() => setPickerOpen(true)}>
                  <ImageIcon size={14} /> Browse
                </button>
              </div>
              {errors.logoUrl && <p className="adm-error">{errors.logoUrl.message}</p>}
            </div>
            <div className="adm-field is-full">
              <label>Alt Text</label>
              <input type="text" className="adm-input" {...register('altText')} />
              {errors.altText && <p className="adm-error">{errors.altText.message}</p>}
            </div>
            <div className="adm-field is-full" style={{ flexDirection: 'row', gap: '16px' }}>
              <label className="adm-check">
                <input type="checkbox" {...register('visible')} /> Visible
              </label>
              <label className="adm-check">
                <input type="checkbox" {...register('isPlaceholder')} /> Placeholder
              </label>
            </div>
            <div className="adm-field is-full" style={{ flexDirection: 'row', gap: '8px' }}>
              <button type="submit" className="adm-btn is-primary">
                <Plus size={14} /> {editingId ? 'Save Logo' : 'Add Logo'}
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
        allowedKinds={['logo', 'image']}
        onClose={() => setPickerOpen(false)}
        onSelect={(media) => {
          setValue('logoUrl', media.url, { shouldValidate: true })
          setValue('altText', media.alt || 'Client brand logo', { shouldValidate: true })
        }}
      />
    </div>
  )
}

/* ------------------------- Testimonials Manager ------------------------- */

interface TestimonialValues {
  clientName: string
  designation: string
  companyName: string
  quote: string
  serviceCategory: string
  portraitUrl?: string
  videoUrl?: string
  approved: boolean
  visible: boolean
  isPlaceholder: boolean
}

export function TestimonialsManagerPage() {
  const { workspace, updateSection } = useCms()
  const section = workspace.sections.find((s) => s.type === 'testimonials')
  const config = section?.config as TestimonialsSectionConfig | undefined
  const items = config?.content.testimonials ?? []
  const [editingId, setEditingId] = useState<string | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TestimonialValues>({
    resolver: zodResolver(testimonialFormSchema),
    defaultValues: {
      clientName: '',
      designation: '',
      companyName: '',
      quote: '',
      serviceCategory: 'branding',
      portraitUrl: '',
      videoUrl: '',
      approved: true,
      visible: true,
      isPlaceholder: false,
    },
  })

  if (!section || !config) return null

  const patchItems = (next: TestimonialItemConfig[]) => {
    updateSection(section.id, (prev) => {
      if (prev.type !== 'testimonials') return prev
      return {
        ...prev,
        config: {
          ...prev.config,
          content: {
            ...prev.config.content,
            testimonials: next.map((t, idx) => ({ ...t, displayOrder: idx })),
          },
        },
      }
    })
  }

  const onSave = (values: TestimonialValues) => {
    if (editingId) {
      patchItems(
        items.map((t) =>
          t.id === editingId
            ? {
                ...t,
                clientName: values.clientName,
                designation: values.designation,
                companyName: values.companyName,
                quote: values.quote,
                serviceCategory: values.serviceCategory,
                desktopPortrait: values.portraitUrl
                  ? { mediaId: null, url: values.portraitUrl, alt: `${values.clientName} portrait` }
                  : null,
                videoUrl: values.videoUrl || null,
                videoProvider: values.videoUrl ? 'mp4' : 'none',
                approved: values.approved,
                visible: values.visible,
                isPlaceholder: values.isPlaceholder,
              }
            : t,
        ),
      )
      setEditingId(null)
    } else {
      patchItems([
        ...items,
        {
          id: `test-${Date.now()}`,
          clientName: values.clientName,
          designation: values.designation,
          companyName: values.companyName,
          quote: values.quote,
          serviceCategory: values.serviceCategory,
          desktopPortrait: values.portraitUrl
            ? { mediaId: null, url: values.portraitUrl, alt: `${values.clientName} portrait` }
            : null,
          mobilePortrait: null,
          portraitAlt: `${values.clientName} portrait`,
          portraitObjectPosition: '50% 25%',
          companyLogo: null,
          verifiedRating: null,
          videoUrl: values.videoUrl || null,
          videoProvider: values.videoUrl ? 'mp4' : 'none',
          videoThumbnail: null,
          captionsUrl: null,
          projectReference: null,
          accentTint: { kind: 'token', token: 'violet' },
          displayOrder: items.length,
          visible: values.visible,
          enabled: true,
          approved: values.approved,
          isPlaceholder: values.isPlaceholder,
        },
      ])
    }
    reset()
  }

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>Testimonials Management</h1>
          <p>Only client-approved, non-placeholder testimonials display in production.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Testimonials ({items.length})</h2>
          <SortableList
            items={items}
            selectedId={editingId}
            onReorder={(ids) => {
              const map = new Map(items.map((t) => [t.id, t]))
              patchItems(ids.map((id) => map.get(id)!).filter(Boolean))
            }}
            renderItem={(t) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ fontSize: '0.86rem' }}>{t.clientName}</strong>
                  <div style={{ fontSize: '0.74rem', color: t.approved ? '#daff55' : '#b5b5c2' }}>
                    {t.companyName} · {t.approved ? 'Approved' : 'Unapproved'}
                  </div>
                </div>
                <button
                  type="button"
                  className="adm-btn is-sm"
                  onClick={() => {
                    setEditingId(t.id)
                    reset({
                      clientName: t.clientName,
                      designation: t.designation,
                      companyName: t.companyName,
                      quote: t.quote,
                      serviceCategory: String(t.serviceCategory),
                      portraitUrl: t.desktopPortrait?.url ?? '',
                      videoUrl: t.videoUrl ?? '',
                      approved: t.approved,
                      visible: t.visible,
                      isPlaceholder: Boolean(t.isPlaceholder),
                    })
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="adm-btn is-sm is-icon is-danger"
                  aria-label="Delete"
                  onClick={() => {
                    if (window.confirm(`Delete testimonial from "${t.clientName}"?`)) {
                      patchItems(items.filter((x) => x.id !== t.id))
                    }
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          />
        </section>

        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>
            {editingId ? 'Edit Testimonial' : 'Add Testimonial'}
          </h2>
          <form onSubmit={(e) => void handleSubmit(onSave)(e)} className="adm-form-grid">
            <div className="adm-field">
              <label>Client Name</label>
              <input type="text" className="adm-input" {...register('clientName')} />
              {errors.clientName && <p className="adm-error">{errors.clientName.message}</p>}
            </div>
            <div className="adm-field">
              <label>Role / Designation</label>
              <input type="text" className="adm-input" {...register('designation')} />
            </div>
            <div className="adm-field">
              <label>Company / Brand</label>
              <input type="text" className="adm-input" {...register('companyName')} />
            </div>
            <div className="adm-field">
              <label>Service</label>
              <select className="adm-select" {...register('serviceCategory')}>
                <option value="branding">Branding</option>
                <option value="content-production">Content Production</option>
                <option value="video-editing">Video Editing</option>
                <option value="graphic-designing">Graphic Designing</option>
                <option value="social-media-management">Social Media Management</option>
              </select>
            </div>
            <div className="adm-field is-full">
              <label>Client Portrait URL</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input type="text" className="adm-input" {...register('portraitUrl')} />
                <button type="button" className="adm-btn" onClick={() => setPickerOpen(true)}>
                  <ImageIcon size={14} /> Browse
                </button>
              </div>
            </div>
            <div className="adm-field is-full">
              <label>Review Quote</label>
              <textarea className="adm-textarea" {...register('quote')} />
              {errors.quote && <p className="adm-error">{errors.quote.message}</p>}
            </div>
            <div className="adm-field is-full" style={{ flexDirection: 'row', gap: '16px', flexWrap: 'wrap' }}>
              <label className="adm-check">
                <input type="checkbox" {...register('approved')} /> Approved for Production
              </label>
              <label className="adm-check">
                <input type="checkbox" {...register('visible')} /> Visible
              </label>
              <label className="adm-check">
                <input type="checkbox" {...register('isPlaceholder')} /> Placeholder
              </label>
            </div>
            <div className="adm-field is-full" style={{ flexDirection: 'row', gap: '8px' }}>
              <button type="submit" className="adm-btn is-primary">
                <Plus size={14} /> {editingId ? 'Save Testimonial' : 'Add Testimonial'}
              </button>
              {editingId && (
                <button type="button" className="adm-btn" onClick={() => { setEditingId(null); reset() }}>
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
        onSelect={(media) => setValue('portraitUrl', media.url)}
      />
    </div>
  )
}

/* ------------------------------ FAQs Manager ------------------------------ */

interface FaqValues {
  question: string
  answer: string
  category: string
  visible: boolean
  enabled: boolean
}

export function FaqsManagerPage() {
  const { workspace, updateSection } = useCms()
  const section = workspace.sections.find((s) => s.type === 'faq')
  const config = section?.config as FaqSectionConfig | undefined
  const faqs = config?.content.faqs ?? []
  const [editingId, setEditingId] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FaqValues>({
    resolver: zodResolver(faqFormSchema),
    defaultValues: {
      question: '',
      answer: '',
      category: 'general',
      visible: true,
      enabled: true,
    },
  })

  if (!section || !config) return null

  const patchFaqs = (next: FaqItemConfig[]) => {
    updateSection(section.id, (prev) => {
      if (prev.type !== 'faq') return prev
      return {
        ...prev,
        config: {
          ...prev.config,
          content: {
            ...prev.config.content,
            faqs: next.map((f, idx) => ({
              ...f,
              displayOrder: idx,
              number: String(idx + 1).padStart(2, '0'),
            })),
          },
        },
      }
    })
  }

  const onSave = (values: FaqValues) => {
    if (editingId) {
      patchFaqs(faqs.map((f) => (f.id === editingId ? { ...f, ...values } : f)))
      setEditingId(null)
    } else {
      patchFaqs([
        ...faqs,
        {
          id: `faq-${Date.now()}`,
          number: String(faqs.length + 1).padStart(2, '0'),
          question: values.question,
          answer: values.answer,
          category: values.category,
          displayOrder: faqs.length,
          visible: values.visible,
          enabled: values.enabled,
        },
      ])
    }
    reset()
  }

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>FAQ Management</h1>
          <p>Add, edit, duplicate, reorder, and toggle accordion questions.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Questions ({faqs.length})</h2>
          <SortableList
            items={faqs}
            selectedId={editingId}
            onReorder={(ids) => {
              const map = new Map(faqs.map((f) => [f.id, f]))
              patchFaqs(ids.map((id) => map.get(id)!).filter(Boolean))
            }}
            renderItem={(f) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ fontSize: '0.86rem' }}>
                    {f.number}. {f.question}
                  </strong>
                </div>
                <button
                  type="button"
                  className="adm-btn is-sm"
                  onClick={() => {
                    setEditingId(f.id)
                    reset({
                      question: f.question,
                      answer: f.answer,
                      category: String(f.category),
                      visible: f.visible,
                      enabled: f.enabled,
                    })
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="adm-btn is-sm is-icon"
                  aria-label="Duplicate"
                  onClick={() =>
                    patchFaqs([
                      ...faqs,
                      { ...f, id: `faq-${Date.now()}`, question: `${f.question} (Copy)` },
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
                    if (window.confirm(`Delete question "${f.question}"?`)) {
                      patchFaqs(faqs.filter((x) => x.id !== f.id))
                    }
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          />
        </section>

        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>
            {editingId ? 'Edit Question' : 'Add Question'}
          </h2>
          <form onSubmit={(e) => void handleSubmit(onSave)(e)} className="adm-form-grid">
            <div className="adm-field is-full">
              <label>Question</label>
              <input type="text" className="adm-input" {...register('question')} />
              {errors.question && <p className="adm-error">{errors.question.message}</p>}
            </div>
            <div className="adm-field is-full">
              <label>Category</label>
              <select className="adm-select" {...register('category')}>
                <option value="general">General</option>
                <option value="branding">Branding</option>
                <option value="content-production">Content Production</option>
                <option value="video-editing">Video Editing</option>
                <option value="graphic-designing">Graphic Designing</option>
                <option value="social-media-management">Social Media Management</option>
              </select>
            </div>
            <div className="adm-field is-full">
              <label>Answer</label>
              <textarea className="adm-textarea" {...register('answer')} />
              {errors.answer && <p className="adm-error">{errors.answer.message}</p>}
            </div>
            <div className="adm-field is-full" style={{ flexDirection: 'row', gap: '16px' }}>
              <label className="adm-check">
                <input type="checkbox" {...register('visible')} /> Visible
              </label>
              <label className="adm-check">
                <input type="checkbox" {...register('enabled')} /> Enabled
              </label>
            </div>
            <div className="adm-field is-full" style={{ flexDirection: 'row', gap: '8px' }}>
              <button type="submit" className="adm-btn is-primary">
                <Plus size={14} /> {editingId ? 'Save FAQ' : 'Add FAQ'}
              </button>
              {editingId && (
                <button type="button" className="adm-btn" onClick={() => { setEditingId(null); reset() }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}
