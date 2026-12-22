import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import './VideoModal.css'

export function VideoModal({
  src,
  title,
  aspectRatio = '16/9',
  close,
}: {
  src: string
  title: string
  aspectRatio?: '16/9' | '9/16' | '4/5' | '1/1'
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const panel = ref.current!
    const video = panel.querySelector('video')!
    panel.showModal()
    void video.play().catch(() => { /* Native controls remain available. */ })
    return () => {
      video.pause()
      panel.close()
    }
  }, [])

  async function dismiss() {
    const panel = ref.current!
    panel.querySelector('video')?.pause()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await panel.animate([{ opacity: 1 }, { opacity: 0 }], 180).finished.catch(() => {})
    }
    panel.close()
    close()
  }

  return <dialog ref={ref} className="studio-video" data-aspect={aspectRatio} aria-label={title} data-lenis-prevent=""
    onCancel={e => { e.preventDefault(); void dismiss() }}
    onClick={e => { if (e.target === e.currentTarget) void dismiss() }}>
    <div>
      <div className="flex items-center justify-between">
        <span>{title}</span>
        <button aria-label="Close video" onClick={() => void dismiss()}><X /></button>
      </div>
      <video src={src} aria-label={title} playsInline controls />
    </div>
  </dialog>
}

