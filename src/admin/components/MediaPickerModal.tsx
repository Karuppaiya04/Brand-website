import { Check, Upload, X } from 'lucide-react'
import { useState } from 'react'
import { useCms } from '../../hooks/useCms'
import type { MediaAssetKind, MediaRef } from '../../types/cms'

interface MediaPickerModalProps {
  open: boolean
  allowedKinds?: MediaAssetKind[]
  onClose: () => void
  onSelect: (media: MediaRef) => void
}

export function MediaPickerModal({
  open,
  allowedKinds = ['image', 'logo', 'video'],
  onClose,
  onSelect,
}: MediaPickerModalProps) {
  const { workspace, addUploadedMedia } = useCms()
  const [filter, setFilter] = useState<MediaAssetKind | 'all'>('all')
  const [uploadError, setUploadError] = useState('')
  const [uploading, setUploading] = useState(false)

  if (!open) return null

  const filtered = workspace.mediaAssets.filter((item) => {
    if (!allowedKinds.includes(item.kind)) return false
    return filter === 'all' ? true : item.kind === filter
  })

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return
    setUploadError('')
    setUploading(true)
    const kind: MediaAssetKind = file.type.startsWith('video/')
      ? 'video'
      : file.type === 'image/svg+xml'
        ? 'logo'
        : 'image'
    const res = await addUploadedMedia(file, kind, file.name)
    setUploading(false)
    if (!res.ok) {
      setUploadError(res.error)
      return
    }
    onSelect({
      mediaId: res.asset.id,
      url: res.asset.publicUrl,
      alt: res.asset.altText,
      mimeType: res.asset.mimeType,
    })
    onClose()
  }

  return (
    <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Select media">
      <div className="adm-modal">
        <div className="adm-modal-head">
          <strong>Media Library Picker</strong>
          <button type="button" className="adm-btn is-icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="adm-modal-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
              marginBottom: '14px',
            }}
          >
            <div style={{ display: 'flex', gap: '6px' }}>
              {(['all', ...allowedKinds] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`adm-tab-btn${filter === k ? ' is-active' : ''}`}
                  onClick={() => setFilter(k)}
                >
                  {k.toUpperCase()}
                </button>
              ))}
            </div>

            <label className="adm-btn is-primary is-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} />
              <span>{uploading ? 'Uploading...' : 'Upload file'}</span>
              <input
                type="file"
                style={{ display: 'none' }}
                accept="image/*,video/mp4,video/webm"
                onChange={(e) => void handleFileChange(e.target.files?.[0])}
              />
            </label>
          </div>

          {uploadError && <p className="adm-error" style={{ marginBottom: '10px' }}>{uploadError}</p>}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
              gap: '10px',
            }}
          >
            {filtered.map((asset) => (
              <button
                key={asset.id}
                type="button"
                className="adm-card"
                style={{
                  textAlign: 'left',
                  padding: '10px',
                  cursor: 'pointer',
                  background: '#151521',
                }}
                onClick={() => {
                  onSelect({
                    mediaId: asset.id,
                    url: asset.publicUrl,
                    alt: asset.altText,
                    width: asset.width ?? undefined,
                    height: asset.height ?? undefined,
                    mimeType: asset.mimeType,
                  })
                  onClose()
                }}
              >
                <div
                  style={{
                    height: '90px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    background: '#08080c',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {asset.kind === 'video' ? (
                    <video
                      src={asset.publicUrl}
                      muted
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <img
                      src={asset.publicUrl}
                      alt={asset.altText}
                      style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                    />
                  )}
                </div>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: '#fff',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {asset.fileName}
                </span>
                <span style={{ fontSize: '0.7rem', color: '#daff55', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Check size={12} /> Select
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
