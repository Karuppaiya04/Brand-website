import {
  ChevronDown,
  ChevronUp,
  Copy,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import {
  footerLimits,
  footerOptions,
  type FooterConfig,
} from '../../config/sections/footer.config'
import { useCms } from '../../hooks/useCms'
import {
  CMS_CONSTRAINTS,
  type AnyPageSectionRecord,
  type BrandColorToken,
  type ColorValue,
  type EntrancePreset,
  type GradientPreset,
  type HoverPreset,
  type MediaRef,
  type TextAlignOption,
} from '../../types/cms'
import { MediaPickerModal } from './MediaPickerModal'

type InspectorTab = 'content' | 'design' | 'desktop' | 'mobile' | 'animation'

const BRAND_TOKENS: Array<{ token: BrandColorToken; hex: string; label: string }> = [
  { token: 'ink', hex: '#08080C', label: 'Ink (#08080C)' },
  { token: 'panel', hex: '#101018', label: 'Panel (#101018)' },
  { token: 'deep', hex: '#0801A6', label: 'Deep Blue (#0801A6)' },
  { token: 'electric', hex: '#0232F8', label: 'Electric Blue (#0232F8)' },
  { token: 'violet', hex: '#8F78FA', label: 'Violet (#8F78FA)' },
  { token: 'lavender', hex: '#F0E3F5', label: 'Soft Lavender (#F0E3F5)' },
  { token: 'coral', hex: '#F67040', label: 'Coral Orange (#F67040)' },
  { token: 'royal', hex: '#0028BD', label: 'Royal Blue (#0028BD)' },
  { token: 'lime', hex: '#DAFF55', label: 'Neon Lime (#DAFF55)' },
  { token: 'white', hex: '#FFFFFF', label: 'White (#FFFFFF)' },
  { token: 'muted', hex: '#B5B5C2', label: 'Muted (#B5B5C2)' },
]

const ENTRANCE_OPTIONS: EntrancePreset[] = [
  'none',
  'fade-up',
  'fade-in',
  'mask-reveal',
  'slide-left',
  'slide-right',
  'stagger-lines',
]

const HOVER_OPTIONS: HoverPreset[] = ['none', 'lift', 'scale', 'tilt', 'magnetic']
const GRADIENT_OPTIONS: GradientPreset[] = [
  'none',
  'brand',
  'brand-reverse',
  'deep-radial',
  'ink-surface',
]

function isMediaRef(val: unknown): val is MediaRef {
  return (
    Boolean(val) &&
    typeof val === 'object' &&
    'url' in (val as Record<string, unknown>) &&
    'alt' in (val as Record<string, unknown>)
  )
}

function isColorValue(val: unknown): val is ColorValue {
  if (!val || typeof val !== 'object') return false
  const obj = val as Record<string, unknown>
  return (
    (obj.kind === 'token' && typeof obj.token === 'string') ||
    (obj.kind === 'hex' && typeof obj.value === 'string')
  )
}

function toHexColor(color: ColorValue): string {
  if (color.kind === 'hex') return color.value.slice(0, 7)
  return BRAND_TOKENS.find((b) => b.token === color.token)?.hex ?? '#08080C'
}

function formatFieldLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^./, (c) => c.toUpperCase())
}

function ColorValueInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: ColorValue
  onChange: (next: ColorValue) => void
}) {
  return (
    <div className="adm-field">
      <label>{label}</label>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <select
          className="adm-select"
          style={{ flex: 1 }}
          value={value.kind === 'token' ? value.token : '__hex__'}
          onChange={(e) => {
            if (e.target.value === '__hex__') {
              onChange({ kind: 'hex', value: toHexColor(value) as `#${string}` })
            } else {
              onChange({ kind: 'token', token: e.target.value as BrandColorToken })
            }
          }}
        >
          {BRAND_TOKENS.map((t) => (
            <option key={t.token} value={t.token}>
              {t.label}
            </option>
          ))}
          <option value="__hex__">Custom Hex</option>
        </select>
        <input
          type="color"
          value={toHexColor(value)}
          onChange={(e) =>
            onChange({ kind: 'hex', value: e.target.value as `#${string}` })
          }
          aria-label={`${label} color picker`}
          style={{
            width: '36px',
            height: '36px',
            padding: '2px',
            background: '#101018',
            border: '1px solid rgba(255,255,255,0.16)',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
        />
      </div>
    </div>
  )
}

function ObjectEditor({
  data,
  onChange,
  onPickMedia,
}: {
  data: Record<string, unknown>
  onChange: (next: Record<string, unknown>) => void
  onPickMedia: (apply: (media: MediaRef) => void) => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {Object.entries(data).map(([key, value]) => {
        if (key === 'id' || key === 'mediaId') return null
        const label = formatFieldLabel(key)

        if (isColorValue(value)) {
          return (
            <ColorValueInput
              key={key}
              label={label}
              value={value}
              onChange={(next) => onChange({ ...data, [key]: next })}
            />
          )
        }

        if (isMediaRef(value)) {
          return (
            <div key={key} className="adm-card" style={{ padding: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{label}</span>
                <button
                  type="button"
                  className="adm-btn is-sm"
                  onClick={() =>
                    onPickMedia((selected) => onChange({ ...data, [key]: selected }))
                  }
                >
                  <ImageIcon size={13} /> Choose
                </button>
              </div>
              {value.url && !value.url.endsWith('.mp4') && (
                <img
                  src={value.url}
                  alt={value.alt}
                  style={{ height: '56px', width: '100%', objectFit: 'contain', background: '#08080c', borderRadius: '6px' }}
                />
              )}
              <input
                type="text"
                className="adm-input"
                placeholder="Alt text"
                value={value.alt}
                onChange={(e) =>
                  onChange({ ...data, [key]: { ...value, alt: e.target.value } })
                }
              />
            </div>
          )
        }

        if (typeof value === 'boolean') {
          return (
            <label key={key} className="adm-check">
              <input
                type="checkbox"
                checked={value}
                onChange={(e) => onChange({ ...data, [key]: e.target.checked })}
              />
              <span>{label}</span>
            </label>
          )
        }

        if (typeof value === 'number') {
          const footerRange = footerLimits[key]
          return (
            <div key={key} className="adm-field">
              <label>{label}</label>
              <input
                type="number"
                step="any"
                min={footerRange?.[0]}
                max={footerRange?.[1]}
                className="adm-input"
                value={Number.isFinite(value) ? value : 0}
                onChange={(e) =>
                  onChange({
                    ...data,
                    [key]: e.target.value === '' ? 0 : Number(e.target.value),
                  })
                }
              />
            </div>
          )
        }

        if (typeof value === 'string') {
          const isHex = /^#(?:[0-9a-fA-F]{6})$/.test(value)
          const selectOpts = footerOptions[key]
          if (selectOpts) {
            return (
              <div key={key} className="adm-field">
                <label>{label}</label>
                <select
                  className="adm-select"
                  value={value}
                  onChange={(e) => onChange({ ...data, [key]: e.target.value })}
                >
                  {selectOpts.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            )
          }
          if (key === 'entrancePreset') {
            return (
              <div key={key} className="adm-field">
                <label>{label}</label>
                <select
                  className="adm-select"
                  value={value}
                  onChange={(e) => onChange({ ...data, [key]: e.target.value })}
                >
                  {ENTRANCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            )
          }
          if (key === 'hoverEffect') {
            return (
              <div key={key} className="adm-field">
                <label>{label}</label>
                <select
                  className="adm-select"
                  value={value}
                  onChange={(e) => onChange({ ...data, [key]: e.target.value })}
                >
                  {HOVER_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            )
          }
          if (key === 'gradientPreset') {
            return (
              <div key={key} className="adm-field">
                <label>{label}</label>
                <select
                  className="adm-select"
                  value={value}
                  onChange={(e) => onChange({ ...data, [key]: e.target.value })}
                >
                  {GRADIENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            )
          }
          if (key === 'textAlign' || key === 'contentAlign' || key === 'headingAlign') {
            return (
              <div key={key} className="adm-field">
                <label>{label}</label>
                <select
                  className="adm-select"
                  value={value}
                  onChange={(e) =>
                    onChange({ ...data, [key]: e.target.value as TextAlignOption })
                  }
                >
                  <option value="left">left</option>
                  <option value="center">center</option>
                  <option value="right">right</option>
                </select>
              </div>
            )
          }
          if (isHex) {
            return (
              <div key={key} className="adm-field">
                <label>{label}</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={value}
                    onChange={(e) => onChange({ ...data, [key]: e.target.value })}
                    style={{ width: '36px', height: '36px', background: 'transparent', border: 0 }}
                  />
                  <input
                    type="text"
                    className="adm-input"
                    value={value}
                    onChange={(e) => onChange({ ...data, [key]: e.target.value })}
                  />
                </div>
              </div>
            )
          }
          if (value.length > 72 || key === 'description' || key === 'answer') {
            return (
              <div key={key} className="adm-field">
                <label>{label}</label>
                <textarea
                  className="adm-textarea"
                  value={value}
                  maxLength={2000}
                  onChange={(e) => onChange({ ...data, [key]: e.target.value })}
                />
              </div>
            )
          }
          return (
            <div key={key} className="adm-field">
              <label>{label}</label>
              <input
                type="text"
                className="adm-input"
                value={value}
                maxLength={400}
                onChange={(e) => onChange({ ...data, [key]: e.target.value })}
              />
            </div>
          )
        }

        if (Array.isArray(value)) {
          return (
            <details key={key} className="adm-card" style={{ padding: '10px' }}>
              <summary style={{ cursor: 'pointer', fontSize: '0.82rem', fontWeight: 700 }}>
                {label} ({value.length})
              </summary>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                {value.map((item, idx) => {
                  if (typeof item === 'string') {
                    return (
                      <div key={idx} style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="text"
                          className="adm-input"
                          value={item}
                          onChange={(e) => {
                            const nextArr = [...value]
                            nextArr[idx] = e.target.value
                            onChange({ ...data, [key]: nextArr })
                          }}
                        />
                        <button
                          type="button"
                          className="adm-btn is-icon is-danger"
                          aria-label="Delete item"
                          onClick={() =>
                            onChange({
                              ...data,
                              [key]: value.filter((_, j) => j !== idx),
                            })
                          }
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )
                  }
                  if (item && typeof item === 'object') {
                    const obj = item as Record<string, unknown>
                    const itemTitle =
                      String(
                        obj.title ||
                          obj.label ||
                          obj.brandName ||
                          obj.question ||
                          obj.clientName ||
                          obj.text ||
                          `Item ${idx + 1}`,
                      ).slice(0, 34)
                    const moveItem = (toIdx: number) => {
                      const nextArr = [...value]
                      const [picked] = nextArr.splice(idx, 1)
                      nextArr.splice(toIdx, 0, picked)
                      onChange({ ...data, [key]: nextArr })
                    }
                    return (
                      <details
                        key={String(obj.id || idx)}
                        style={{
                          padding: '8px',
                          borderRadius: '8px',
                          border: '1px solid rgba(255,255,255,0.08)',
                          background: '#0b0b12',
                        }}
                      >
                        <summary style={{ cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>
                          {itemTitle}
                        </summary>
                        <div style={{ marginTop: '8px' }}>
                          <ObjectEditor
                            data={obj}
                            onChange={(nextObj) => {
                              const nextArr = value.map((r, j) => (j === idx ? nextObj : r))
                              onChange({ ...data, [key]: nextArr })
                            }}
                            onPickMedia={onPickMedia}
                          />
                          <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                            <button
                              type="button"
                              className="adm-btn is-sm is-icon"
                              disabled={idx === 0}
                              onClick={() => moveItem(idx - 1)}
                              aria-label="Move up"
                            >
                              <ChevronUp size={13} />
                            </button>
                            <button
                              type="button"
                              className="adm-btn is-sm is-icon"
                              disabled={idx === value.length - 1}
                              onClick={() => moveItem(idx + 1)}
                              aria-label="Move down"
                            >
                              <ChevronDown size={13} />
                            </button>
                            <button
                              type="button"
                              className="adm-btn is-sm is-icon"
                              onClick={() => {
                                const clone = {
                                  ...(structuredClone(obj) as Record<string, unknown>),
                                  id: `item-${Date.now()}`,
                                }
                                onChange({ ...data, [key]: [...value, clone] })
                              }}
                              aria-label="Duplicate item"
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              type="button"
                              className="adm-btn is-sm is-icon is-danger"
                              onClick={() =>
                                onChange({
                                  ...data,
                                  [key]: value.filter((_, j) => j !== idx),
                                })
                              }
                              aria-label="Remove item"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </details>
                    )
                  }
                  return null
                })}
                {value.length > 0 && typeof value[0] === 'string' && (
                  <button
                    type="button"
                    className="adm-btn is-sm"
                    onClick={() => onChange({ ...data, [key]: [...value, 'New item'] })}
                  >
                    <Plus size={13} /> Add item
                  </button>
                )}
              </div>
            </details>
          )
        }

        if (value && typeof value === 'object') {
          return (
            <details key={key} className="adm-card" style={{ padding: '10px' }}>
              <summary style={{ cursor: 'pointer', fontSize: '0.82rem', fontWeight: 700 }}>
                {label}
              </summary>
              <div style={{ marginTop: '10px' }}>
                <ObjectEditor
                  data={value as Record<string, unknown>}
                  onChange={(nextNested) => onChange({ ...data, [key]: nextNested })}
                  onPickMedia={onPickMedia}
                />
              </div>
            </details>
          )
        }

        return null
      })}
    </div>
  )
}

interface SectionInspectorProps {
  selectedSection: AnyPageSectionRecord | null
  isFooterSelected: boolean
}

export function SectionInspector({
  selectedSection,
  isFooterSelected,
}: SectionInspectorProps) {
  const { workspace, updateSection, updateFooter, resetSectionToDefault } = useCms()
  const [tab, setTab] = useState<InspectorTab>('content')
  const [mediaTarget, setMediaTarget] = useState<{
    apply: (media: MediaRef) => void
  } | null>(null)

  if (isFooterSelected) {
    const f = workspace.footerConfig
    const tabMap: Record<InspectorTab, Record<string, unknown>> = {
      content: f.content as unknown as Record<string, unknown>,
      design: f.colors as unknown as Record<string, unknown>,
      desktop: f.desktop as unknown as Record<string, unknown>,
      mobile: f.mobile as unknown as Record<string, unknown>,
      animation: f.animation as unknown as Record<string, unknown>,
    }

    const patchFooterTab = (nextObj: Record<string, unknown>) => {
      updateFooter((prev) => ({
        ...prev,
        ...(tab === 'content' ? { content: nextObj as unknown as FooterConfig['content'] } : {}),
        ...(tab === 'design' ? { colors: nextObj as unknown as FooterConfig['colors'] } : {}),
        ...(tab === 'desktop' ? { desktop: nextObj as unknown as FooterConfig['desktop'] } : {}),
        ...(tab === 'mobile' ? { mobile: nextObj as unknown as FooterConfig['mobile'] } : {}),
        ...(tab === 'animation' ? { animation: nextObj as unknown as FooterConfig['animation'] } : {}),
      }))
    }

    return (
      <div className="adm-ed-right">
        <div className="adm-ed-head">
          <h2>Footer Settings</h2>
          <label className="adm-check">
            <input
              type="checkbox"
              checked={f.visible.footer}
              onChange={(e) =>
                updateFooter((prev) => ({
                  ...prev,
                  visible: { ...prev.visible, footer: e.target.checked },
                }))
              }
            />
            <span>Visible</span>
          </label>
        </div>

        <div className="adm-tabs">
          {(['content', 'design', 'desktop', 'mobile', 'animation'] as InspectorTab[]).map((t) => (
            <button
              key={t}
              type="button"
              className={`adm-tab-btn${tab === t ? ' is-active' : ''}`}
              onClick={() => setTab(t)}
            >
              {formatFieldLabel(t)}
            </button>
          ))}
        </div>

        <div className="adm-ed-scroll">
          <ObjectEditor
            data={tabMap[tab]}
            onChange={patchFooterTab}
            onPickMedia={(apply) => setMediaTarget({ apply })}
          />
        </div>

        <MediaPickerModal
          open={Boolean(mediaTarget)}
          onClose={() => setMediaTarget(null)}
          onSelect={(media) => mediaTarget?.apply(media)}
        />
      </div>
    )
  }

  if (!selectedSection) {
    return (
      <div className="adm-ed-right">
        <div className="adm-ed-head">
          <h2>Inspector</h2>
        </div>
        <div className="adm-ed-scroll">
          <p style={{ color: '#b5b5c2', fontSize: '0.875rem' }}>
            Select any website section on the left panel or click directly inside the live preview
            to edit Content, Design, Desktop, Mobile, and Animation settings.
          </p>
        </div>
      </div>
    )
  }

  const configObj = selectedSection.config as unknown as Record<InspectorTab, Record<string, unknown>>

  const updateCurrentTab = (nextObj: Record<string, unknown>) => {
    updateSection(selectedSection.id, (prev) => ({
      ...prev,
      config: {
        ...prev.config,
        [tab]: nextObj,
      },
    }) as AnyPageSectionRecord)
  }

  return (
    <div className="adm-ed-right">
      <div className="adm-ed-head">
        <div style={{ minWidth: 0 }}>
          <h2 style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {selectedSection.label}
          </h2>
          <span style={{ fontSize: '0.72rem', color: '#8f78fa' }}>
            #{selectedSection.sectionKey} · {selectedSection.type}
          </span>
        </div>
        <button
          type="button"
          className="adm-btn is-sm"
          title="Reset section to defaults"
          onClick={() => {
            if (window.confirm(`Reset "${selectedSection.label}" to default settings?`)) {
              resetSectionToDefault(selectedSection.id)
            }
          }}
        >
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      <div className="adm-tabs">
        {(['content', 'design', 'desktop', 'mobile', 'animation'] as InspectorTab[]).map((t) => (
          <button
            key={t}
            type="button"
            className={`adm-tab-btn${tab === t ? ' is-active' : ''}`}
            onClick={() => setTab(t)}
          >
            {formatFieldLabel(t)}
          </button>
        ))}
      </div>

      <div className="adm-ed-scroll">
        <div className="adm-field">
          <label>Admin Section Label</label>
          <input
            type="text"
            className="adm-input"
            value={selectedSection.label}
            onChange={(e) =>
              updateSection(selectedSection.id, (prev) => ({
                ...prev,
                label: e.target.value,
              }))
            }
          />
        </div>

        <ObjectEditor
          data={configObj[tab]}
          onChange={updateCurrentTab}
          onPickMedia={(apply) => setMediaTarget({ apply })}
        />

        {tab === 'desktop' && (
          <p style={{ fontSize: '0.72rem', color: '#7d7d92', margin: '4px 0 0' }}>
            Safe ranges active ({CMS_CONSTRAINTS.paddingY.desktop.min}–{CMS_CONSTRAINTS.paddingY.desktop.max}px).
          </p>
        )}
      </div>

      <MediaPickerModal
        open={Boolean(mediaTarget)}
        onClose={() => setMediaTarget(null)}
        onSelect={(media) => mediaTarget?.apply(media)}
      />
    </div>
  )
}
