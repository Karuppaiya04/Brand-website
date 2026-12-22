import { Copy, Eye, EyeOff, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { SECTION_LIBRARY_CATALOG } from '../../config/sectionRegistry'
import { useCms } from '../../hooks/useCms'
import type { SectionType } from '../../types/cms'
import { SortableList } from '../components/SortableList'

export function SectionsManagerPage() {
  const {
    workspace,
    addSection,
    duplicateSection,
    deleteSection,
    toggleSectionEnabled,
    reorderSections,
    publishChanges,
    restoreRevision,
  } = useCms()
  const [selectedType, setSelectedType] = useState<SectionType>('portfolio')
  const [note, setNote] = useState('')

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>Section Management & Revisions</h1>
          <p>
            Drag and drop sections to change display order, duplicate, enable/disable, or rollback
            published snapshots.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <select
            className="adm-select"
            style={{ width: '230px' }}
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as SectionType)}
            aria-label="Choose section type to add"
          >
            {SECTION_LIBRARY_CATALOG.map((item) => (
              <option key={item.type} value={item.type}>
                {item.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="adm-btn is-primary"
            onClick={() => addSection(selectedType)}
          >
            <Plus size={15} /> Add Section
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(300px, 1fr)', gap: '18px' }}>
        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>
            Homepage Section Order ({workspace.sections.length})
          </h2>

          <SortableList
            items={workspace.sections}
            onReorder={reorderSections}
            renderItem={(sec, idx) => (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flex: 1,
                }}
              >
                <div>
                  <strong style={{ fontSize: '0.88rem' }}>
                    {idx + 1}. {sec.label}
                  </strong>
                  <div style={{ fontSize: '0.74rem', color: '#8f78fa' }}>
                    #{sec.sectionKey} · {sec.type}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className="adm-btn is-sm"
                    onClick={() => toggleSectionEnabled(sec.id)}
                  >
                    {sec.isEnabled ? <Eye size={13} /> : <EyeOff size={13} />}
                    {sec.isEnabled ? 'Enabled' : 'Disabled'}
                  </button>
                  <button
                    type="button"
                    className="adm-btn is-sm is-icon"
                    aria-label="Duplicate"
                    onClick={() => duplicateSection(sec.id)}
                  >
                    <Copy size={13} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn is-sm is-icon is-danger"
                    aria-label="Delete"
                    disabled={workspace.sections.length <= 1}
                    onClick={() => {
                      if (window.confirm(`Delete section "${sec.label}"?`)) {
                        deleteSection(sec.id)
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
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Publish & Rollback History</h2>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
            <input
              type="text"
              className="adm-input"
              placeholder="Optional release note..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button
              type="button"
              className="adm-btn is-primary"
              onClick={() => {
                void publishChanges(note || undefined)
                setNote('')
              }}
            >
              Publish
            </button>
          </div>

          <div className="adm-list">
            {workspace.revisions.map((rev) => (
              <div key={rev.revisionId} className="adm-row" style={{ justifyContent: 'space-between' }}>
                <div>
                  <strong style={{ fontSize: '0.84rem' }}>v{rev.version}</strong>
                  <div style={{ fontSize: '0.74rem', color: '#b5b5c2' }}>
                    {rev.note} · {new Date(rev.publishedAt).toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  className="adm-btn is-sm"
                  onClick={() => {
                    if (window.confirm(`Restore v${rev.version}?`)) {
                      void restoreRevision(rev.revisionId)
                    }
                  }}
                >
                  <RotateCcw size={13} /> Restore
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
