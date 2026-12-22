import { FileText, Paperclip, X } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'

interface ProjectAttachmentUploadProps {
  visible: boolean
  heading: string
  files: File[]
  maxFiles: number
  maxBytes: number
  allowedExtensions: string[]
  error?: string
  onUpdateFiles: (files: File[]) => void
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function ProjectAttachmentUpload({
  visible,
  heading,
  files,
  maxFiles,
  maxBytes,
  allowedExtensions,
  error,
  onUpdateFiles,
}: ProjectAttachmentUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  if (!visible) return null

  const acceptList = allowedExtensions.map((ext) => `.${ext}`).join(',')
  const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10

  const appendFiles = (incomingList: FileList | null) => {
    if (!incomingList) return
    const next = [...files]
    for (const file of Array.from(incomingList)) {
      if (next.length >= maxFiles) break
      const exists = next.some(
        (f) => f.name === file.name && f.size === file.size,
      )
      if (!exists) next.push(file)
    }
    onUpdateFiles(next)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    appendFiles(event.dataTransfer.files)
  }

  return (
    <div className="ct-form-group" data-ct-form-group>
      <label htmlFor="ct-attachment-input" className="ct-group-heading">
        {heading}
      </label>

      <div
        className={`ct-dropzone${isDragging ? ' is-dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id="ct-attachment-input"
          type="file"
          multiple
          accept={acceptList}
          className="sr-only"
          onChange={(e) => {
            appendFiles(e.target.files)
            e.target.value = ''
          }}
        />

        <button
          type="button"
          className="ct-dropzone-trigger"
          onClick={() => inputRef.current?.click()}
        >
          <span className="ct-dropzone-icon" aria-hidden="true">
            <Paperclip size={18} />
          </span>
          <span className="ct-dropzone-text">
            <strong>Click to attach files</strong> or drag and drop here
          </span>
          <span className="ct-dropzone-hint">
            {allowedExtensions.join(', ').toUpperCase()} · Max {maxMb} MB each · Up to {maxFiles} files
          </span>
        </button>
      </div>

      {files.length > 0 && (
        <ul className="ct-file-list" aria-label="Selected project attachments">
          {files.map((file, idx) => (
            <li key={`${file.name}-${idx}`} className="ct-file-chip">
              <FileText size={15} aria-hidden="true" />
              <span className="ct-file-name">{file.name}</span>
              <span className="ct-file-size">{formatBytes(file.size)}</span>
              <button
                type="button"
                className="ct-file-remove"
                aria-label={`Remove ${file.name}`}
                onClick={() =>
                  onUpdateFiles(files.filter((_, i) => i !== idx))
                }
              >
                <X size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="ct-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
