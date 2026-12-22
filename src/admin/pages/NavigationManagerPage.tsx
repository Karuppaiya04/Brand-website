import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useCms } from '../../hooks/useCms'
import { navigationItemFormSchema } from '../../schemas/cmsSchemas'
import type { NavigationItem } from '../../types/cms'
import { SortableList } from '../components/SortableList'

interface NavItemValues {
  label: string
  targetType: 'anchor' | 'route' | 'external' | 'modal'
  href: string
  isVisible: boolean
  openInNewTab: boolean
}

export function NavigationManagerPage() {
  const { workspace, updateHeaderMenu } = useCms()
  const menu = workspace.headerMenu
  const [editingId, setEditingId] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NavItemValues>({
    resolver: zodResolver(navigationItemFormSchema),
    defaultValues: {
      label: '',
      targetType: 'anchor',
      href: '#contact',
      isVisible: true,
      openInNewTab: false,
    },
  })

  const startEdit = (item: NavigationItem) => {
    setEditingId(item.id)
    reset({
      label: item.label,
      targetType: item.targetType,
      href: item.href,
      isVisible: item.isVisible,
      openInNewTab: item.openInNewTab,
    })
  }

  const onSaveItem = (values: NavItemValues) => {
    if (editingId) {
      updateHeaderMenu((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === editingId ? { ...item, ...values } : item,
        ),
      }))
      setEditingId(null)
    } else {
      const next: NavigationItem = {
        id: `nav-${Date.now()}`,
        menuId: menu.id,
        label: values.label,
        targetType: values.targetType,
        href: values.href,
        displayOrder: menu.items.length,
        isVisible: values.isVisible,
        openInNewTab: values.openInNewTab,
      }
      updateHeaderMenu((prev) => ({
        ...prev,
        items: [...prev.items, next],
      }))
    }
    reset({
      label: '',
      targetType: 'anchor',
      href: '#contact',
      isVisible: true,
      openInNewTab: false,
    })
  }

  const reorder = (orderedIds: string[]) => {
    const map = new Map(menu.items.map((i) => [i.id, i]))
    const next: NavigationItem[] = []
    for (const id of orderedIds) {
      const found = map.get(id)
      if (found) next.push(found)
    }
    updateHeaderMenu((prev) => ({
      ...prev,
      items: next.map((i, idx) => ({ ...i, displayOrder: idx })),
    }))
  }

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>Navigation Management</h1>
          <p>Manage header links, order, destinations, and the main Header CTA button.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Header Links</h2>

          <SortableList
            items={menu.items}
            selectedId={editingId}
            onReorder={reorder}
            renderItem={(item) => (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flex: 1, gap: '8px' }}>
                <div>
                  <strong style={{ fontSize: '0.88rem' }}>{item.label}</strong>
                  <div style={{ fontSize: '0.75rem', color: '#8f78fa' }}>
                    {item.targetType} · {item.href}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className="adm-btn is-sm"
                    onClick={() => startEdit(item)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="adm-btn is-sm is-icon"
                    aria-label="Toggle visibility"
                    onClick={() =>
                      updateHeaderMenu((prev) => ({
                        ...prev,
                        items: prev.items.map((i) =>
                          i.id === item.id ? { ...i, isVisible: !i.isVisible } : i,
                        ),
                      }))
                    }
                  >
                    {item.isVisible ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  <button
                    type="button"
                    className="adm-btn is-sm is-icon is-danger"
                    aria-label="Delete link"
                    onClick={() => {
                      if (window.confirm(`Remove link "${item.label}"?`)) {
                        updateHeaderMenu((prev) => ({
                          ...prev,
                          items: prev.items.filter((i) => i.id !== item.id),
                        }))
                      }
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            )}
          />

          <div style={{ marginTop: '18px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px' }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '0.92rem' }}>Header CTA Button</h3>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label>CTA Label</label>
                <input
                  type="text"
                  className="adm-input"
                  value={menu.ctaLabel}
                  onChange={(e) =>
                    updateHeaderMenu((prev) => ({ ...prev, ctaLabel: e.target.value }))
                  }
                />
              </div>
              <div className="adm-field">
                <label>CTA Destination</label>
                <input
                  type="text"
                  className="adm-input"
                  value={menu.ctaTarget.href}
                  onChange={(e) =>
                    updateHeaderMenu((prev) => ({
                      ...prev,
                      ctaTarget: { ...prev.ctaTarget, href: e.target.value },
                    }))
                  }
                />
              </div>
            </div>
          </div>
        </section>

        <section className="adm-panel">
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>
            {editingId ? 'Edit Navigation Link' : 'Add Navigation Link'}
          </h2>
          <form onSubmit={(e) => void handleSubmit(onSaveItem)(e)} className="adm-form-grid">
            <div className="adm-field is-full">
              <label>Label</label>
              <input type="text" className="adm-input" {...register('label')} />
              {errors.label && <p className="adm-error">{errors.label.message}</p>}
            </div>

            <div className="adm-field">
              <label>Type</label>
              <select className="adm-select" {...register('targetType')}>
                <option value="anchor">Section Anchor (#id)</option>
                <option value="route">Internal Route (/path)</option>
                <option value="external">External URL</option>
                <option value="modal">Modal</option>
              </select>
            </div>

            <div className="adm-field">
              <label>Destination</label>
              <input type="text" className="adm-input" {...register('href')} />
              {errors.href && <p className="adm-error">{errors.href.message}</p>}
            </div>

            <div className="adm-field is-full" style={{ flexDirection: 'row', gap: '16px' }}>
              <label className="adm-check">
                <input type="checkbox" {...register('isVisible')} /> Visible
              </label>
              <label className="adm-check">
                <input type="checkbox" {...register('openInNewTab')} /> Open in new tab
              </label>
            </div>

            <div className="adm-field is-full" style={{ flexDirection: 'row', gap: '8px' }}>
              <button type="submit" className="adm-btn is-primary">
                <Plus size={14} /> {editingId ? 'Update Link' : 'Add Link'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => {
                    setEditingId(null)
                    reset({ label: '', targetType: 'anchor', href: '#contact', isVisible: true, openInNewTab: false })
                  }}
                >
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
