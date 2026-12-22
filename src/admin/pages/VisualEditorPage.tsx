import {
  Copy,
  Eye,
  EyeOff,
  Monitor,
  Plus,
  Redo2,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  UploadCloud,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { SECTION_LIBRARY_CATALOG } from '../../config/sectionRegistry'
import { useCms } from '../../hooks/useCms'
import type { SectionType } from '../../types/cms'
import { SectionInspector } from '../components/SectionInspector'
import { SortableList } from '../components/SortableList'

type ViewportMode = 'desktop' | 'tablet' | 'mobile'

export function VisualEditorPage() {
  const {
    workspace,
    canUndo,
    canRedo,
    undo,
    redo,
    addSection,
    duplicateSection,
    deleteSection,
    toggleSectionEnabled,
    reorderSections,
    publishChanges,
  } = useCms()

  const [selectedId, setSelectedId] = useState<string>(
    () => workspace.sections[0]?.id ?? '',
  )
  const [footerSelected, setFooterSelected] = useState(false)
  const [viewport, setViewport] = useState<ViewportMode>('desktop')
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 })
  const stageRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      setStageSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const selectedSection =
    workspace.sections.find((s) => s.id === selectedId) ?? null

  const postPreviewSync = useCallback(
    (focusSectionKey?: string) => {
      iframeRef.current?.contentWindow?.postMessage(
        {
          type: 'ics-editor-sync',
          workspace,
          selectedSectionId: footerSelected ? 'footer' : selectedId,
          focusSectionKey,
        },
        location.origin,
      )
    },
    [workspace, footerSelected, selectedId],
  )

  useEffect(() => {
    postPreviewSync()
  }, [postPreviewSync])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== location.origin) return
      if (event.data?.type === 'ics-preview-ready') {
        postPreviewSync()
      } else if (event.data?.type === 'ics-preview-select') {
        if (event.data.sectionId === 'footer') {
          setFooterSelected(true)
        } else if (typeof event.data.sectionId === 'string') {
          setFooterSelected(false)
          setSelectedId(event.data.sectionId)
        }
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [postPreviewSync])

  const selectSection = (id: string, sectionKey: string) => {
    setFooterSelected(false)
    setSelectedId(id)
    postPreviewSync(sectionKey)
  }

  const handlePublish = async () => {
    setPublishing(true)
    await publishChanges('Published via Visual Website Editor')
    setPublishing(false)
  }

  return (
    <div className="adm-editor-shell">
      {/* Left Panel: Section List + Order + Visibility + Add/Duplicate/Delete */}
      <div className="adm-ed-left">
        <div className="adm-ed-head">
          <h2>Sections ({workspace.sections.length + 1})</h2>
          <button
            type="button"
            className="adm-btn is-primary is-sm"
            onClick={() => setAddModalOpen(true)}
          >
            <Plus size={14} /> Add
          </button>
        </div>

        <div className="adm-ed-scroll">
          <SortableList
            items={workspace.sections}
            selectedId={footerSelected ? null : selectedId}
            onReorder={reorderSections}
            renderItem={(sec) => (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <button
                  type="button"
                  onClick={() => selectSection(sec.id, sec.sectionKey)}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    textAlign: 'left',
                    background: 'transparent',
                    border: 0,
                    color: sec.isEnabled ? '#ffffff' : '#7d7d92',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    padding: 0,
                  }}
                >
                  {sec.label}
                </button>

                <button
                  type="button"
                  className="adm-btn is-sm is-icon"
                  aria-label={sec.isEnabled ? 'Hide section' : 'Show section'}
                  onClick={() => toggleSectionEnabled(sec.id)}
                >
                  {sec.isEnabled ? <Eye size={13} /> : <EyeOff size={13} />}
                </button>
                <button
                  type="button"
                  className="adm-btn is-sm is-icon"
                  aria-label="Duplicate section"
                  onClick={() => duplicateSection(sec.id)}
                >
                  <Copy size={13} />
                </button>
                <button
                  type="button"
                  className="adm-btn is-sm is-icon is-danger"
                  aria-label="Delete section"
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
            )}
          />

          <button
            type="button"
            className={`adm-row${footerSelected ? ' is-selected' : ''}`}
            style={{
              width: '100%',
              justifyContent: 'space-between',
              cursor: 'pointer',
              color: '#ffffff',
            }}
            onClick={() => {
              setFooterSelected(true)
              postPreviewSync('footer')
            }}
          >
            <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Footer (Global)</span>
            <span className="adm-badge">Pinned Bottom</span>
          </button>
        </div>
      </div>

      {/* Center Panel: Actual Component Live Preview */}
      <div className="adm-ed-center">
        <div className="adm-ed-toolbar">
          <div className="adm-viewport-pills" role="group" aria-label="Preview viewport">
            <button
              type="button"
              className={`adm-viewport-btn${viewport === 'desktop' ? ' is-active' : ''}`}
              onClick={() => setViewport('desktop')}
            >
              <Monitor size={14} /> Desktop
            </button>
            <button
              type="button"
              className={`adm-viewport-btn${viewport === 'tablet' ? ' is-active' : ''}`}
              onClick={() => setViewport('tablet')}
            >
              <Tablet size={14} /> Tablet
            </button>
            <button
              type="button"
              className={`adm-viewport-btn${viewport === 'mobile' ? ' is-active' : ''}`}
              onClick={() => setViewport('mobile')}
            >
              <Smartphone size={14} /> Mobile
            </button>
          </div>

          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <button
              type="button"
              className="adm-btn is-sm is-icon"
              disabled={!canUndo}
              onClick={undo}
              title="Undo"
              aria-label="Undo"
            >
              <Undo2 size={14} />
            </button>
            <button
              type="button"
              className="adm-btn is-sm is-icon"
              disabled={!canRedo}
              onClick={redo}
              title="Redo"
              aria-label="Redo"
            >
              <Redo2 size={14} />
            </button>
            <button
              type="button"
              className="adm-btn is-primary is-sm"
              disabled={publishing}
              onClick={() => void handlePublish()}
            >
              <UploadCloud size={14} /> {publishing ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </div>

        <div className="adm-stage" ref={stageRef}>
          {(() => {
            const targetWidth =
              viewport === 'desktop' ? 1280 : viewport === 'tablet' ? 768 : 390
            const availW = Math.max(240, stageSize.width - 24)
            const availH = Math.max(360, stageSize.height - 24)
            const scale = Math.min(1, availW / targetWidth)
            return (
              <div
                style={{
                  width: `${Math.round(targetWidth * scale)}px`,
                  height: `${Math.round(availH)}px`,
                  overflow: 'hidden',
                }}
              >
                <div
                  className={`adm-preview-frame-wrap is-${viewport}`}
                  style={{
                    width: `${targetWidth}px`,
                    height: `${Math.round(availH / scale)}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                  }}
                >
                  <iframe
                    ref={iframeRef}
                    title="Live website preview"
                    src="/?preview=draft&embed=editor"
                    className="adm-preview-iframe"
                  />
                </div>
              </div>
            )
          })()}
        </div>
      </div>

      {/* Right Panel: 5-Tab Section Inspector */}
      <SectionInspector
        selectedSection={selectedSection}
        isFooterSelected={footerSelected}
      />

      {addModalOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Add section">
          <div className="adm-modal">
            <div className="adm-modal-head">
              <strong>Add Section from Component Library</strong>
              <button
                type="button"
                className="adm-btn is-icon"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="adm-modal-body">
              <div className="adm-grid-cards" style={{ marginBottom: 0 }}>
                {SECTION_LIBRARY_CATALOG.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    className="adm-card"
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      background: '#161624',
                    }}
                    onClick={() => {
                      const created = addSection(item.type as SectionType)
                      setFooterSelected(false)
                      setSelectedId(created.id)
                      setAddModalOpen(false)
                    }}
                  >
                    <span className="adm-badge" style={{ width: 'fit-content' }}>
                      {item.category}
                    </span>
                    <strong style={{ fontSize: '0.95rem', color: '#fff' }}>{item.label}</strong>
                    <span style={{ fontSize: '0.78rem', color: '#b5b5c2' }}>
                      {item.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
