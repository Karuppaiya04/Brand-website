import { Copy, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { useCms } from '../../hooks/useCms'
import type { MediaAssetKind } from '../../types/cms'

export function MediaLibraryPage() {
  const { workspace, addUploadedMedia, removeMediaAsset } = useCms()
  const [filter, setFilter] = useState<MediaAssetKind | 'all'>('all')
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)

  const handleUpload = async (file: File | undefined) => {
    if (!file) return
    setError('')
    setUploading(true)
    const kind: MediaAssetKind = file.type.startsWith('video/')
      ? 'video'
      : file.type === 'image/svg+xml'
        ? 'logo'
        : 'image'
    const res = await addUploadedMedia(file, kind, file.name)
    setUploading(false)
    if (!res.ok) setError(res.error)
  }

  const assets = workspace.mediaAssets.filter((m) =>
    filter === 'all' ? true : m.kind === filter,
  )

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>Media Library</h1>
          <p>
            Images (WebP/PNG/JPEG/AVIF ≤ 5MB), Logos (SVG/PNG/WebP ≤ 2MB), Videos (MP4/WebM ≤ 50MB).
          </p>
        </div>

        <label className="adm-btn is-primary" style={{ cursor: 'pointer' }}>
          <Upload size={15} />
          <span>{uploading ? 'Uploading...' : 'Upload Media'}</span>
          <input
            type="file"
            style={{ display: 'none' }}
            accept="image/*,video/mp4,video/webm"
            onChange={(e) => void handleUpload(e.target.files?.[0])}
          />
        </label>
      </div>

      {error && (
        <div
          className="adm-panel"
          style={{ borderColor: '#f67040', marginBottom: '14px', color: '#ffb090' }}
        >
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
        {(['all', 'image', 'logo', 'video'] as const).map((k) => (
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

      <div className="adm-grid-cards">
        {assets.map((asset) => (
          <article key={asset.id} className="adm-card">
            <div
              style={{
                height: '132px',
                borderRadius: '10px',
                overflow: 'hidden',
                background: '#060609',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {asset.kind === 'video' ? (
                <video
                  src={asset.publicUrl}
                  muted
                  controls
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

            <strong
              style={{
                fontSize: '0.84rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {asset.fileName}
            </strong>
            <span style={{ fontSize: '0.74rem', color: '#b5b5c2' }}>
              {asset.kind} · {Math.round(asset.sizeBytes / 1024)} KB
            </span>

            <div style={{ display: 'flex', gap: '6px', marginTop: 'auto' }}>
              <button
                type="button"
                className="adm-btn is-sm"
                style={{ flex: 1 }}
                onClick={() => void navigator.clipboard?.writeText(asset.publicUrl)}
              >
                <Copy size={12} /> Copy URL
              </button>
              <button
                type="button"
                className="adm-btn is-sm is-icon is-danger"
                aria-label="Delete media asset"
                onClick={() => {
                  const res = removeMediaAsset(asset.id)
                  if (!res.ok) {
                    setError(
                      `Cannot delete "${asset.fileName}" because it is referenced in: ${res.dependencies.join(', ')}`,
                    )
                  } else {
                    setError('')
                  }
                }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
