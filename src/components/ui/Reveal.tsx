import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { maskImage, parallax, reveal } from '../../animation/studio'
import { useStudioMotion } from '../../hooks/useStudioMotion'

function animateGroup(root: HTMLDivElement, compact: boolean) {
  reveal(root, Array.from(root.querySelectorAll<HTMLElement>(':scope > *')), compact)
}

export function RevealGroup({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useStudioMotion(animateGroup)
  return <div ref={ref} className={className}>{children}</div>
}

function animateImage(root: HTMLDivElement, compact: boolean) {
  const layer = root.firstElementChild
  if (!(layer instanceof HTMLElement)) return
  if (compact) {
    reveal(root, [layer], true)
  } else {
    maskImage(root)
    if (root.hasAttribute('data-parallax')) parallax(root, layer, 5)
  }
}

type ImageProps = ComponentPropsWithoutRef<'img'> & {
  alt: string
  src: string
  width: number
  height: number
  depth?: boolean
}

export function RevealImage({ depth, loading = 'lazy', decoding = 'async', ...props }: ImageProps) {
  const ref = useStudioMotion(animateImage)
  return (
    <div ref={ref} className="studio-frame" data-parallax={depth || undefined}>
      <img loading={loading} decoding={decoding} {...props} />
    </div>
  )
}
