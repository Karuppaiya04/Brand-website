import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Image as ImageIcon, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useCms } from '../../hooks/useCms'
import { globalThemeFormSchema, seoFormSchema } from '../../schemas/cmsSchemas'
import { defaultGlobalTheme } from '../../services/cmsDefaults'
import type { BrandColorToken } from '../../types/cms'
import { MediaPickerModal } from '../components/MediaPickerModal'

interface SeoValues {
  metaTitle: string
  metaDescription: string
  canonicalUrl?: string
  ogTitle: string
  ogDescription: string
  robotsIndex: boolean
}

export function SeoSettingsPage() {
  const { workspace, updateSeo } = useCms()
  const [saved, setSaved] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SeoValues>({
    resolver: zodResolver(seoFormSchema),
    values: {
      metaTitle: workspace.seo.metaTitle,
      metaDescription: workspace.seo.metaDescription,
      canonicalUrl: workspace.seo.canonicalUrl ?? '',
      ogTitle: workspace.seo.ogTitle,
      ogDescription: workspace.seo.ogDescription,
      robotsIndex: workspace.seo.robotsIndex,
    },
  })

  const previewTitle = useWatch({ control, name: 'metaTitle' })
  const previewDesc = useWatch({ control, name: 'metaDescription' })

  const onSave = (values: SeoValues) => {
    updateSeo((prev) => ({
      ...prev,
      metaTitle: values.metaTitle,
      metaDescription: values.metaDescription,
      canonicalUrl: values.canonicalUrl || null,
      ogTitle: values.ogTitle,
      ogDescription: values.ogDescription,
      robotsIndex: values.robotsIndex,
      updatedAt: new Date().toISOString(),
    }))
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>SEO Settings</h1>
          <p>Configure document title, meta description, canonical URL, Open Graph tags, and indexing.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
        <form onSubmit={(e) => void handleSubmit(onSave)(e)} className="adm-panel">
          <div className="adm-form-grid">
            <div className="adm-field is-full">
              <label>Meta Title</label>
              <input type="text" className="adm-input" {...register('metaTitle')} />
              {errors.metaTitle && <p className="adm-error">{errors.metaTitle.message}</p>}
            </div>

            <div className="adm-field is-full">
              <label>Meta Description</label>
              <textarea className="adm-textarea" {...register('metaDescription')} />
              {errors.metaDescription && <p className="adm-error">{errors.metaDescription.message}</p>}
            </div>

            <div className="adm-field is-full">
              <label>Canonical URL</label>
              <input type="text" className="adm-input" placeholder="https://example.com/" {...register('canonicalUrl')} />
              {errors.canonicalUrl && <p className="adm-error">{errors.canonicalUrl.message}</p>}
            </div>

            <div className="adm-field">
              <label>Open Graph Title</label>
              <input type="text" className="adm-input" {...register('ogTitle')} />
            </div>

            <div className="adm-field">
              <label>Open Graph Image</label>
              <button type="button" className="adm-btn" onClick={() => setPickerOpen(true)}>
                <ImageIcon size={14} /> {workspace.seo.ogImage ? 'Change OG Image' : 'Select OG Image'}
              </button>
            </div>

            <div className="adm-field is-full">
              <label>Open Graph Description</label>
              <textarea className="adm-textarea" {...register('ogDescription')} />
            </div>

            <div className="adm-field is-full">
              <label className="adm-check">
                <input type="checkbox" {...register('robotsIndex')} /> Allow search engines to index page
              </label>
            </div>

            <div className="adm-field is-full" style={{ flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
              <button type="submit" className="adm-btn is-primary">Save SEO Draft</button>
              {saved && (
                <span style={{ color: '#daff55', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <CheckCircle2 size={14} /> Saved
                </span>
              )}
            </div>
          </div>
        </form>

        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Search Result Preview</h2>
          <div style={{ padding: '16px', borderRadius: '10px', background: '#08080c', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.78rem', color: '#8f78fa', marginBottom: '4px' }}>
              {workspace.seo.canonicalUrl || 'https://your-studio-domain.com'}
            </div>
            <div style={{ fontSize: '1.12rem', fontWeight: 700, color: '#daff55', marginBottom: '6px' }}>
              {previewTitle || 'ICS — Creative Media Studio'}
            </div>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#b5b5c2', lineHeight: 1.5 }}>
              {previewDesc || 'Branding, content production, video editing, graphic design and social media management.'}
            </p>
          </div>
        </section>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        allowedKinds={['image']}
        onClose={() => setPickerOpen(false)}
        onSelect={(media) => updateSeo((prev) => ({ ...prev, ogImage: media }))}
      />
    </div>
  )
}

/* -------------------------- Global Theme Settings -------------------------- */

interface GlobalThemeValues {
  studioName: string
  contactEmail?: string
  containerMaxWidthPx: number
  palette: Record<BrandColorToken, string>
}

export function GlobalThemePage() {
  const { workspace, updateTheme } = useCms()
  const [saved, setSaved] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GlobalThemeValues>({
    resolver: zodResolver(globalThemeFormSchema),
    values: {
      studioName: workspace.theme.studioName,
      contactEmail: workspace.theme.contactEmail ?? '',
      containerMaxWidthPx: workspace.theme.containerMaxWidthPx,
      palette: workspace.theme.palette,
    },
  })

  const onSave = (values: GlobalThemeValues) => {
    updateTheme((prev) => ({
      ...prev,
      studioName: values.studioName,
      contactEmail: values.contactEmail || null,
      containerMaxWidthPx: values.containerMaxWidthPx,
      palette: values.palette as Record<BrandColorToken, `#${string}`>,
      updatedAt: new Date().toISOString(),
    }))
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>Global Theme & Brand Settings</h1>
          <p>Customize brand color tokens, studio identity, logo, and container max-width.</p>
        </div>

        <button
          type="button"
          className="adm-btn"
          onClick={() => updateTheme(() => defaultGlobalTheme)}
        >
          <RotateCcw size={14} /> Reset Default Palette
        </button>
      </div>

      <form onSubmit={(e) => void handleSubmit(onSave)(e)} className="adm-panel">
        <div className="adm-form-grid">
          <div className="adm-field">
            <label>Studio Name</label>
            <input type="text" className="adm-input" {...register('studioName')} />
            {errors.studioName && <p className="adm-error">{errors.studioName.message}</p>}
          </div>

          <div className="adm-field">
            <label>Contact Email</label>
            <input type="email" className="adm-input" {...register('contactEmail')} />
            {errors.contactEmail && <p className="adm-error">{errors.contactEmail.message}</p>}
          </div>

          <div className="adm-field">
            <label>Max Container Width (px)</label>
            <input
              type="number"
              className="adm-input"
              {...register('containerMaxWidthPx', { valueAsNumber: true })}
            />
          </div>

          <div className="adm-field">
            <label>Header Logo</label>
            <button type="button" className="adm-btn" onClick={() => setPickerOpen(true)}>
              <ImageIcon size={14} /> Choose Brand Logo
            </button>
          </div>
        </div>

        <h2 style={{ margin: '22px 0 12px', fontSize: '1rem' }}>Brand Color Tokens</h2>
        <div className="adm-grid-cards">
          {(Object.keys(workspace.theme.palette) as BrandColorToken[]).map((token) => (
            <div key={token} className="adm-card" style={{ padding: '12px' }}>
              <label
                htmlFor={`pal-${token}`}
                style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase' }}
              >
                --color-{token}
              </label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  id={`pal-${token}`}
                  type="text"
                  className="adm-input"
                  {...register(`palette.${token}`)}
                />
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button type="submit" className="adm-btn is-primary">Save Theme Draft</button>
          {saved && (
            <span style={{ color: '#daff55', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <CheckCircle2 size={14} /> Saved
            </span>
          )}
        </div>
      </form>

      <MediaPickerModal
        open={pickerOpen}
        allowedKinds={['logo', 'image']}
        onClose={() => setPickerOpen(false)}
        onSelect={(media) => updateTheme((prev) => ({ ...prev, logoLight: media }))}
      />
    </div>
  )
}
